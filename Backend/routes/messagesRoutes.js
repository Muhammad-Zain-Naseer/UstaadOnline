const express = require('express');
const sql = require('../db'); 
const { authenticateUser } = require('../middleware/authMiddleware'); 
const router = express.Router();


router.get('/all-users/:self_id', async (req, res) => {
    const { self_id } = req.params;

    try {
        
        const allUsers = await sql`
            SELECT users.name, users.user_id
            FROM users
            WHERE users.user_id != ${self_id};
        `;
        res.json(allUsers);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/user-by-name/:name', async (req, res) => {
    const { name } = req.params;
    
    try {
        
        const result = await sql`
            SELECT user_id, name FROM users WHERE name = ${name}
        `;
        
        if (result.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(result[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.post('/chats', authenticateUser, async (req, res) => {
    const { self_id, pair_id, chat_history } = req.body;

    if (!self_id || !pair_id || !chat_history) {
        return res.status(400).json({ error: 'self_id, pair_id, and chat_history are required' });
    }

    try {
        
        const existingChat = await sql`
            SELECT * FROM chats 
            WHERE (self_id = ${self_id} AND pair_id = ${pair_id}) 
            OR (self_id = ${pair_id} AND pair_id = ${self_id})
        `;
        
        const newMessage = chat_history.self_chat_list[0]; 

        if (!newMessage) {
            return res.status(400).json({ error: 'No new message to save' });
        }

        newMessage.read = true;
        
        const recipientMessage = {...newMessage, read: false};

        if (existingChat.length > 0) {
            const senderChat = existingChat.find(chat => 
                parseInt(chat.self_id) === parseInt(self_id) && 
                parseInt(chat.pair_id) === parseInt(pair_id)
            );
            
            const recipientChat = existingChat.find(chat => 
                parseInt(chat.self_id) === parseInt(pair_id) && 
                parseInt(chat.pair_id) === parseInt(self_id)
            );

            if (senderChat) {
                
                await sql`
                    UPDATE chats 
                    SET chat_history = jsonb_set(chat_history, '{self_chat_list}', (chat_history->'self_chat_list')::jsonb || ${JSON.stringify([newMessage])}::jsonb),
                        timestamp = CURRENT_TIMESTAMP 
                    WHERE chat_id = ${senderChat.chat_id}
                `;
            } else {
                
                await sql`
                    INSERT INTO chats (self_id, pair_id, chat_history) 
                    VALUES (${self_id}, ${pair_id}, ${JSON.stringify(chat_history)})
                `;
            }

            if (recipientChat) {
                
                await sql`
                    UPDATE chats 
                    SET chat_history = jsonb_set(chat_history, '{pair_chat_list}', (chat_history->'pair_chat_list')::jsonb || ${JSON.stringify([recipientMessage])}::jsonb),
                        timestamp = CURRENT_TIMESTAMP 
                    WHERE chat_id = ${recipientChat.chat_id}
                `;
            } else {
                const recipientChatHistory = {
                    self_chat_list: [],
                    pair_chat_list: [recipientMessage]
                };
                
                await sql`
                    INSERT INTO chats (self_id, pair_id, chat_history) 
                    VALUES (${pair_id}, ${self_id}, ${JSON.stringify(recipientChatHistory)})
                `;
            }
        } else {
            
            await sql`
                INSERT INTO chats (self_id, pair_id, chat_history) 
                VALUES (${self_id}, ${pair_id}, ${JSON.stringify(chat_history)})
            `;

            const recipientChatHistory = {
                self_chat_list: [],
                pair_chat_list: [recipientMessage]
            };

            
            await sql`
                INSERT INTO chats (self_id, pair_id, chat_history) 
                VALUES (${pair_id}, ${self_id}, ${JSON.stringify(recipientChatHistory)})
            `;
        }

        res.status(201).json({ message: 'Chat updated successfully' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/chats/:self_id/:pair_id', async (req, res) => {
    const { self_id, pair_id } = req.params;

    if (!self_id || !pair_id) {
        return res.status(400).json({ error: 'self_id and pair_id are required' });
    }

    try {
        
        const result = await sql`
            SELECT * FROM chats 
            WHERE (self_id = ${self_id} AND pair_id = ${pair_id}) 
            ORDER BY timestamp
        `;
        
        res.status(200).json(result);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/started-chats/:self_id', async (req, res) => {
    const { self_id } = req.params;

    try {
        
        const result = await sql`
            SELECT DISTINCT 
                CASE 
                    WHEN c.self_id = ${self_id} THEN u2.user_id
                    ELSE u1.user_id
                END as user_id,
                CASE 
                    WHEN c.self_id = ${self_id} THEN u2.name
                    ELSE u1.name
                END as name
             FROM chats c
             JOIN users u1 ON c.self_id = u1.user_id
             JOIN users u2 ON c.pair_id = u2.user_id
             WHERE c.self_id = ${self_id} OR c.pair_id = ${self_id}
        `;
        
        res.status(200).json(result);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.post('/mark-read', authenticateUser, async (req, res) => {
    const { self_id, pair_id } = req.body;
    
    if (!self_id || !pair_id) {
        return res.status(400).json({ error: 'self_id and pair_id are required' });
    }
    
    try {
        
        const chatResult = await sql`
            SELECT * FROM chats 
            WHERE self_id = ${self_id} AND pair_id = ${pair_id}
        `;
        
        if (chatResult.length === 0) {
            return res.status(404).json({ error: 'Chat not found' });
        }
        
        const chat = chatResult[0];
        const chatHistory = typeof chat.chat_history === 'string' 
            ? JSON.parse(chat.chat_history) 
            : chat.chat_history;
        
        if (chatHistory.pair_chat_list && chatHistory.pair_chat_list.length > 0) {
            const updatedPairChatList = chatHistory.pair_chat_list.map(msg => ({
                ...msg,
                read: true
            }));
            
            
            await sql`
                UPDATE chats 
                SET chat_history = jsonb_set(chat_history, '{pair_chat_list}', ${JSON.stringify(updatedPairChatList)}::jsonb) 
                WHERE chat_id = ${chat.chat_id}
            `;
        }
        
        res.status(200).json({ message: 'Messages marked as read' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/unread-counts/:self_id', authenticateUser, async (req, res) => {
    const { self_id } = req.params;
    
    try {
        
        const chatsResult = await sql`
            SELECT * FROM chats 
            WHERE self_id = ${self_id}
        `;
        
        const unreadCounts = {};
        
        for (const chat of chatsResult) {
            const chatHistory = typeof chat.chat_history === 'string' 
                ? JSON.parse(chat.chat_history) 
                : chat.chat_history;
            
            if (chatHistory.pair_chat_list && chatHistory.pair_chat_list.length > 0) {
                const unreadCount = chatHistory.pair_chat_list.filter(msg => !msg.read).length;
                
                if (unreadCount > 0) {
                    unreadCounts[chat.pair_id] = unreadCount;
                }
            }
        }
        
        res.status(200).json(unreadCounts);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});


router.get('/user-by-id/:user_id', async (req, res) => {
    const { user_id } = req.params;
    
    try {
        
        const result = await sql`
            SELECT user_id, name FROM users WHERE user_id = ${user_id}
        `;
        
        if (result.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        res.json(result[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;