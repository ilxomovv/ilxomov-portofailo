const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Xabarlarni saqlash uchun fayl
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Xabarlarni o'qish funksiyasi
function getMessages() {
    try {
        if (fs.existsSync(MESSAGES_FILE)) {
            const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('Xabarlarni o\'qishda xatolik:', error);
    }
    return [];
}

// Xabarlarni saqlash funksiyasi
function saveMessages(messages) {
    try {
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
    } catch (error) {
        console.log('Xabarlarni saqlashda xatolik:', error);
    }
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname)); // Statik fayllar uchun

// Email konfiguratsiyasi (o'zingizning emailingizni kiriting)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'your-email@gmail.com', // O'zingizning email manzilingiz
        pass: 'your-app-password'     // Gmail app password
    }
});

// Contact form API endpoint - xabar yuborish
app.post('/api/contact', async (req, res) => {
    const { name, email, message } = req.body;
    
    // Xabarlar ro'yxatini olish
    const messages = getMessages();
    
    // Yangi xabar qo'shish
    const newMessage = {
        id: Date.now(),
        name: name,
        email: email,
        message: message,
        vaqt: new Date().toLocaleString('uz-UZ')
    };
    
    messages.unshift(newMessage); // Eng yangi xabar birinchi
    
    // Xabarlarni faylga saqlash
    saveMessages(messages);
    
    console.log('Yangi xabar keldi:');
    console.log('Ism:', name);
    console.log('Email:', email);
    console.log('Xabar:', message);
    
    // Email yuborish (ixtiyoriy)
    try {
        const mailOptions = {
            from: 'your-email@gmail.com',
            to: 'your-email@gmail.com',
            subject: `Portfoliodan xabar: ${name}`,
            text: `Ism: ${name}\nEmail: ${email}\n\nXabar:\n${message}`
        };
        
        await transporter.sendMail(mailOptions);
        console.log('Email yuborildi!');
    } catch (error) {
        console.log('Email yuborishda xatolik:', error.message);
    }
    
    res.json({ 
        success: true, 
        message: 'Xabar qabul qilindi!'
    });
});

// Barcha xabarlarni olish API endpoint
app.get('/api/messages', (req, res) => {
    const messages = getMessages();
    res.json({ success: true, messages: messages });
});

// Bitta xabarni o'chirish API endpoint
app.delete('/api/messages/:id', (req, res) => {
    const messageId = parseInt(req.params.id);
    let messages = getMessages();
    
    messages = messages.filter(msg => msg.id !== messageId);
    saveMessages(messages);
    
    console.log(`Xabar o'chirildi: ID ${messageId}`);
    res.json({ success: true, message: 'Xabar o\'chirildi' });
});

// Serverni ishga tushirish
app.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} da ishga tushdi`);
    console.log('Contact formni test qilish uchun: http://localhost:${PORT}/index.html');
});
