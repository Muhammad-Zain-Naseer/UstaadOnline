const express = require('express');
const multer = require('multer');
const sql = require('../db'); 
const { authenticateUser } = require('../middleware/authMiddleware');
const router = express.Router();

const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || 
        file.mimetype === 'image/jpeg' || 
        file.mimetype === 'image/png') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG and PNG files are allowed'), false);
    }
  }
});

const multerUpload = upload.any();

router.get('/', authenticateUser, async (req, res) => {
  try {
    
    const userId = req.user.userId;
    
    
    const educationEntries = await sql`
      SELECT 
        entry_id as id, 
        institution, 
        degree, 
        field, 
        start_year as "startYear", 
        end_year as "endYear", 
        is_current as current 
      FROM education_entries 
      WHERE user_id = ${userId} 
      ORDER BY start_year DESC, institution
    `;
    
    
    for (const entry of educationEntries) {
      
      const documents = await sql`
        SELECT 
          document_id as id, 
          file_name as name, 
          file_size as size, 
          file_type as type
        FROM education_documents 
        WHERE entry_id = ${entry.id}
      `;
      
      entry.documents = documents;
    }
    
    res.json({ educationEntries });
    
  } catch (error) {
    console.error('Error fetching education data:', error);
    res.status(500).json({ error: 'Failed to fetch education data' });
  }
});

router.post('/', authenticateUser, multerUpload, async (req, res) => {
  try {
    
    
    const userId = req.user.userId;
    
    const educationData = JSON.parse(req.body.educationData || '{}');
    const { entries = [], entriesToDelete = [] } = educationData;
    
    
    await sql.begin(async (transaction) => {
      
      if (entriesToDelete.length > 0) {
        await transaction`
          DELETE FROM education_entries 
          WHERE entry_id IN ${transaction(entriesToDelete)} 
          AND user_id = ${userId}
        `;
      }
      
      const updatedEntries = [];
      
      
      for (const entry of entries) {
        let entryId;
        
        if (!entry.isNew && entry.id) {
          
          const updateResult = await transaction`
            UPDATE education_entries 
            SET 
              institution = ${entry.institution}, 
              degree = ${entry.degree}, 
              field = ${entry.field}, 
              start_year = ${entry.startYear}, 
              end_year = ${entry.endYear || null}, 
              is_current = ${entry.current},
              updated_at = NOW()
            WHERE entry_id = ${entry.id} AND user_id = ${userId}
            RETURNING entry_id
          `;
          
          if (updateResult.length === 0) {
            throw new Error('Unauthorized access to education entry');
          }
          
          entryId = updateResult[0].entry_id;
        } else {
          
          const insertResult = await transaction`
            INSERT INTO education_entries 
            (user_id, institution, degree, field, start_year, end_year, is_current) 
            VALUES (
              ${userId}, 
              ${entry.institution}, 
              ${entry.degree}, 
              ${entry.field}, 
              ${entry.startYear}, 
              ${entry.endYear || null}, 
              ${entry.current}
            ) 
            RETURNING entry_id
          `;
          
          entryId = insertResult[0].entry_id;
        }
        
        
        if (entry.documentsToDelete && entry.documentsToDelete.length > 0) {
          await transaction`
            DELETE FROM education_documents 
            WHERE document_id IN ${transaction(entry.documentsToDelete)}
          `;
        }
        
        
        if (entry.documents && entry.documents.length > 0) {
          for (const doc of entry.documents) {
            if (doc.isNew && doc.fileKey) {
              const file = req.files.find(f => f.fieldname === doc.fileKey);
              
              if (file) {
                await transaction`
                  INSERT INTO education_documents 
                  (entry_id, file_name, file_size, file_type, file_data) 
                  VALUES (
                    ${entryId},
                    ${file.originalname},
                    ${file.size},
                    ${file.mimetype},
                    ${file.buffer}
                  )
                `;
              }
            }
          }
        }
        
        
        const updatedEntry = {
          id: entryId,
          institution: entry.institution,
          degree: entry.degree,
          field: entry.field,
          startYear: entry.startYear,
          endYear: entry.endYear || null,
          current: entry.current
        };
        
        
        const documents = await transaction`
          SELECT 
            document_id as id, 
            file_name as name, 
            file_size as size, 
            file_type as type
          FROM education_documents 
          WHERE entry_id = ${entryId}
        `;
        
        updatedEntry.documents = documents;
        updatedEntries.push(updatedEntry);
      }
      
      
      res.json({ success: true, educationEntries: updatedEntries });
    });
    
  } catch (error) {
    console.error('Error updating education data:', error);
    res.status(500).json({ error: 'Failed to update education data' });
  }
});

router.get('/documents/:documentId', authenticateUser, async (req, res) => {
  try {
    const documentId = req.params.documentId;
    const userId = req.user.userId;
    
    
    const documentResult = await sql`
      SELECT 
        d.document_id, 
        d.file_name, 
        d.file_type, 
        d.file_data 
      FROM education_documents d
      JOIN education_entries e ON d.entry_id = e.entry_id
      WHERE d.document_id = ${documentId} AND e.user_id = ${userId}
    `;
    
    if (documentResult.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const document = documentResult[0];
    
    res.setHeader('Content-Type', document.file_type);
    res.setHeader('Content-Disposition', `attachment; filename="${document.file_name}"`);
    res.send(document.file_data);
    
  } catch (error) {
    console.error('Error fetching document:', error);
    res.status(500).json({ error: 'Failed to fetch document' });
  }
});

router.delete('/documents/:documentId', authenticateUser, async (req, res) => {
  try {
    
    await sql.begin(async (transaction) => {
      const documentId = req.params.documentId;
      const userId = req.user.userId;
      
      
      const verifyResult = await transaction`
        SELECT 1 FROM education_documents d
        JOIN education_entries e ON d.entry_id = e.entry_id
        WHERE d.document_id = ${documentId} AND e.user_id = ${userId}
      `;
      
      if (verifyResult.length === 0) {
        throw new Error('Document not found');
      }
      
      
      await transaction`
        DELETE FROM education_documents 
        WHERE document_id = ${documentId}
      `;
      
      res.json({ success: true });
    });
    
  } catch (error) {
    console.error('Error deleting document:', error);
    if (error.message === 'Document not found') {
      res.status(404).json({ error: 'Document not found' });
    } else {
      res.status(500).json({ error: 'Failed to delete document' });
    }
  }
});

module.exports = router;