// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        // Close mobile menu if open
        navLinks.classList.remove('active');

        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Scroll Animation - Reveal Elements on Scroll
const revealElements = () => {
    const reveals = document.querySelectorAll('.service-card, .portfolio-item');
    
    reveals.forEach((element, index) => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const revealPoint = 150;

        if (elementTop < windowHeight - revealPoint) {
            setTimeout(() => {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100);
        }
    });
};

// Initial styles for animation
document.querySelectorAll('.service-card, .portfolio-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
});

// Window scroll event
window.addEventListener('scroll', revealElements);

// Xabarlarni yuklash funksiyasi
async function loadMessages() {
    try {
        const response = await fetch('http://localhost:3001/api/messages');
        const result = await response.json();
        
        const messagesList = document.getElementById('messages-list');
        
        if (result.success && result.messages.length > 0) {
            let html = '';
            result.messages.forEach(msg => {
                html += `
                <div class="message-card">
                    <div class="message-header">
                        <strong>${msg.name}</strong>
                        <span class="message-time">${msg.vaqt}</span>
                    </div>
                    <div class="message-email">${msg.email}</div>
                    <p class="message-text">${msg.message}</p>
                    <button class="delete-btn" onclick="deleteMessage(${msg.id})">O'chirish</button>
                </div>
                `;
            });
            messagesList.innerHTML = html;
        } else {
            messagesList.innerHTML = '<p class="no-messages">Hozircha xabarlar yo\'q</p>';
        }
    } catch (error) {
        console.error('Xatolik:', error);
        document.getElementById('messages-list').innerHTML = 
            '<p class="no-messages">Xabarlarni yuklashda xatolik. Server ishga tushganmi?</p>';
    }
}

// Xabarni o'chirish funksiyasi
async function deleteMessage(id) {
    if (confirm('Bu xabarni o\'chirmoqchimisiz?')) {
        try {
            const response = await fetch(`http://localhost:3001/api/messages/${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            
            if (result.success) {
                loadMessages(); // Xabarlarni yangilash
            }
        } catch (error) {
            console.error('Xatolik:', error);
            alert('Xabarni o\'chirishda xatolik');
        }
    }
}

// Sahifa yuklanganda xabarlarni avtomatik yuklash
document.addEventListener('DOMContentLoaded', loadMessages);

// Form Submission Handler - API ga ma'lumot yuborish
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form data
        const nameInput = document.querySelector('input[type="text"]');
        const emailInput = document.querySelector('input[type="email"]');
        const messageInput = document.querySelector('textarea');
        
        const formData = {
            name: nameInput.value,
            email: emailInput.value,
            message: messageInput.value
        };
        
        // Serverga POST so'rov yuborish
        try {
            const response = await fetch('http://localhost:3001/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();
            
            if (result.success) {
                alert('Xabaringiz yuborildi! Rahmat.');
                contactForm.reset();
            } else {
                alert('Xatolik yuz berdi. Qayta urinib ko\'ring.');
            }
            
        } catch (error) {
            console.error('Xatolik:', error);
            alert('Server bilan bog\'lanishda xatolik. Server ishga tushganmi?');
        }
    });
}

// Navbar Background Change on Scroll
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
});

// Active Link Highlighting
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navItems.forEach(item => {
        item.style.color = '';
        if (item.getAttribute('href') === `#${current}`) {
            item.style.color = '#2563eb';
        }
    });
});
