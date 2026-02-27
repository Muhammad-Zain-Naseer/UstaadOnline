
require('dotenv').config();
const sql = require('./db');

async function createTables() {
  try {
    console.log('Creating database schema...');

    
    await sql`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role_enum') THEN
          CREATE TYPE user_role_enum AS ENUM ('admin', 'tutor', 'student');
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tutor_response_status_enum') THEN
          CREATE TYPE tutor_response_status_enum AS ENUM ('Pending', 'Accepted', 'Rejected');
        END IF;
      END
      $$;
    `;
    console.log('Created enum types');

    
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        user_id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role user_role_enum,
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW(),
        verification_token TEXT,
        is_tutor_verified BOOLEAN DEFAULT FALSE,
        is_admin BOOLEAN DEFAULT FALSE,
        qualification TEXT,
        session_rate DECIMAL(10, 2),
        reset_token VARCHAR(255),
        reset_token_expiry TIMESTAMP
      );
    `;
    console.log('Created users table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS blacklisted_tokens (
        id SERIAL PRIMARY KEY,
        token TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('Created blacklisted_tokens table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS chats (
        chat_id SERIAL PRIMARY KEY,
        self_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        pair_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        chat_history JSONB NOT NULL,
        timestamp TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('Created chats table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS education_entries (
        entry_id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        institution VARCHAR(255) NOT NULL,
        degree VARCHAR(255) NOT NULL,
        field VARCHAR(255),
        start_year VARCHAR(4) NOT NULL,
        end_year VARCHAR(4),
        is_current BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('Created education_entries table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS education_documents (
        document_id SERIAL PRIMARY KEY,
        entry_id INTEGER NOT NULL REFERENCES education_entries(entry_id) ON DELETE CASCADE,
        file_name VARCHAR(255) NOT NULL,
        file_size INTEGER NOT NULL,
        file_type VARCHAR(100) NOT NULL,
        file_data BYTEA NOT NULL,
        uploaded_at TIMESTAMP DEFAULT NOW()
      );
    `;
    console.log('Created education_documents table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS reviews (
        review_id SERIAL PRIMARY KEY,
        tutor_id INTEGER NOT NULL REFERENCES users(user_id),
        student_id INTEGER NOT NULL REFERENCES users(user_id),
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        review_text TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('Created reviews table');

    
    await sql`
      CREATE TABLE IF NOT EXISTS study_plans (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        subject VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('Created study_plans table');

    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_user_id_completed ON study_plans(user_id, completed);
    `;
    console.log('Created study_plans index');

    
    await sql`
      CREATE TABLE IF NOT EXISTS sessions (
        session_id SERIAL PRIMARY KEY,
        tutor_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        student_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        subject VARCHAR(255) NOT NULL,
        payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending',
        session_date DATE NOT NULL,
        session_time TIME NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        duration INTEGER NOT NULL DEFAULT 60,
        tutor_response_status tutor_response_status_enum DEFAULT 'Pending',
        session_status VARCHAR(50) DEFAULT 'Pending',
        CONSTRAINT unique_tutor_time UNIQUE (tutor_id, session_date, session_time)
      );
    `;
    console.log('Created sessions table');

    
    await sql`
      CREATE OR REPLACE FUNCTION set_default_end_time()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.end_time := NEW.start_time + (NEW.duration * interval '1 minute');
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;
    console.log('Created set_default_end_time function');

    
    await sql`
      CREATE TABLE IF NOT EXISTS tutor_slots (
        availability_id SERIAL PRIMARY KEY,
        tutor_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        weekday VARCHAR(10) NOT NULL,
        start_time TIME NOT NULL,
        duration INTEGER NOT NULL,
        isbooked BOOLEAN NOT NULL DEFAULT FALSE,
        subject VARCHAR(255) NOT NULL,
        price INTEGER NOT NULL DEFAULT 1000,
        description TEXT,
        end_time TIME
      );
    `;
    console.log('Created tutor_slots table');

    
    await sql`
      CREATE TRIGGER set_end_time_trigger
      BEFORE INSERT ON tutor_slots
      FOR EACH ROW
      WHEN (NEW.end_time IS NULL)
      EXECUTE FUNCTION set_default_end_time();
    `;
    console.log('Created tutor_slots trigger');

    
    await sql`
      CREATE TABLE IF NOT EXISTS tutor_subjects (
        id SERIAL PRIMARY KEY,
        tutor_id INTEGER NOT NULL,
        subject VARCHAR(255) NOT NULL
      );
    `;
    console.log('Created tutor_subjects table');

    console.log('Database schema created successfully');
  } catch (error) {
    console.error('Error creating database schema:', error);
  } finally {
    
    await sql.end();
  }
}

createTables();