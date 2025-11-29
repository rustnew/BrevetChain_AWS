// Base URL for API calls
const API_BASE_URL = 'http://localhost:8080/api/v1';
// DOM Elements
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
const dashboardSections = document.querySelectorAll('.dashboard-section');
const loadingModal = document.getElementById('loadingModal');
// Navigation toggle for mobile
menuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});
// Sidebar navigation
sidebarLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        // Remove active class from all links
        sidebarLinks.forEach(l => l.classList.remove('active'));
        // Add active class to clicked link
        link.classList.add('active');
        // Show corresponding section
        const sectionId = link.getAttribute('data-section');
        showSection(sectionId);
    });
});
// Header navigation
document.getElementById('navDashboard').addEventListener('click', (e) => {
    e.preventDefault();
    showSection('dashboard');
    setActiveNav('navDashboard');
});
document.getElementById('navRegister').addEventListener('click', (e) => {
    e.preventDefault();
    showSection('register');
    setActiveNav('navRegister');
});
document.getElementById('navSubmit').addEventListener('click', (e) => {
    e.preventDefault();
    showSection('submit-idea');
    setActiveNav('navSubmit');
});
document.getElementById('navStatus').addEventListener('click', (e) => {
    e.preventDefault();
    showSection('status');
    setActiveNav('navStatus');
});
// Show a specific section
function showSection(sectionId) {
    dashboardSections.forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}
// Set active navigation
function setActiveNav(navId) {
    const navLinks = document.querySelectorAll('#navMenu a');
    navLinks.forEach(link => link.classList.remove('active'));
    document.getElementById(navId).classList.add('active');
}
// Show loading modal
function showLoading() {
    loadingModal.classList.add('active');
}
// Hide loading modal
function hideLoading() {
    loadingModal.classList.remove('active');
}
// Format JSON data for display
function formatJson(data) {
    return JSON.stringify(data, null, 2);
}
// Handle API errors
function handleApiError(error) {
    console.error('API Error:', error);
    hideLoading();
    return { success: false, message: 'Erreur de connexion au serveur. Vérifiez que le backend est démarré.' };
}
// Register User Form
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        full_name: document.getElementById('full_name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value || null,
        country: document.getElementById('country').value || null,
        wallet_address: document.getElementById('wallet_address').value
    };
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('registerResult');
        const resultCard = document.getElementById('registerResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Utilisateur créé avec succès!</strong></p>
                    <p>ID: ${data.user_id}</p>
                    <p>Message: ${data.message}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la création'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
        // Refresh dashboard stats
        loadDashboardStats();
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('registerResult');
        const resultCard = document.getElementById('registerResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Submit Idea Form
document.getElementById('submitIdeaForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const userId = document.getElementById('user_id').value;
    const rawIdea = document.getElementById('raw_idea').value;
    const formData = {
        raw_idea: rawIdea
    };
    // Add user_id only if provided
    if (userId) {
        formData.user_id = userId;
    }
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/submit-idea`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('submitIdeaResult');
        const resultCard = document.getElementById('submitIdeaResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Idée soumise avec succès!</strong></p>
                    <p>ID: ${data.idea_id}</p>
                    <p>Message: ${data.message}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la soumission'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
        // Refresh dashboard stats
        loadDashboardStats();
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('submitIdeaResult');
        const resultCard = document.getElementById('submitIdeaResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Generate Summary Form
document.getElementById('generateSummaryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ideaId = document.getElementById('idea_id').value;
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/generate-summary/${ideaId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('generateSummaryResult');
        const resultCard = document.getElementById('generateSummaryResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Résumé généré avec succès!</strong></p>
                    <p>ID du résumé: ${data.summary_id}</p>
                    <p>ID de l'idée: ${data.idea_id}</p>
                    <p>Statut: ${data.status}</p>
                    <p>Message: ${data.message}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la génération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
        // Refresh dashboard stats
        loadDashboardStats();
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('generateSummaryResult');
        const resultCard = document.getElementById('generateSummaryResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Register Proof Form
document.getElementById('registerProofForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const summaryId = document.getElementById('summary_id').value;
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/register-proof/${summaryId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('registerProofResult');
        const resultCard = document.getElementById('registerProofResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Preuve enregistrée avec succès!</strong></p>
                    <p>ID de transaction: ${data.transaction_id}</p>
                    <p>ID du résumé: ${data.summary_id}</p>
                    <p>Timestamp: ${data.timestamp}</p>
                    <p>Statut: ${data.status}</p>
                    <p>Message: ${data.message}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de l\'enregistrement'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
        // Refresh dashboard stats
        loadDashboardStats();
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('registerProofResult');
        const resultCard = document.getElementById('registerProofResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Certificate Form
document.getElementById('certificateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const summaryId = document.getElementById('cert_summary_id').value;
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/certificate/${summaryId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('certificateResult');
        const resultCard = document.getElementById('certificateResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Certificat récupéré avec succès!</strong></p>
                    <p>Hash: ${data.hash}</p>
                    <p>Timestamp: ${data.timestamp}</p>
                    <p>ID de transaction: ${data.hedera_tx_id}</p>
                    <p>Lien de vérification: <a href="${data.explorer_url}" target="_blank">${data.explorer_url}</a></p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la récupération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('certificateResult');
        const resultCard = document.getElementById('certificateResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Status Form
document.getElementById('statusForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ideaId = document.getElementById('status_idea_id').value;
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/status/${ideaId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('statusResult');
        const resultCard = document.getElementById('statusResultCard');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Statut récupéré avec succès!</strong></p>
                    <p>ID de l'idée: ${data.idea_id}</p>
                    <p>Idée reçue: ${data.idea_received ? '✅' : '❌'}</p>
                    <p>Résumé IA prêt: ${data.ia_summary_ready ? '✅' : '❌'}</p>
                    <p>Preuve Hedera enregistrée: ${data.hedera_proof_registered ? '✅' : '❌'}</p>
                    <p>Agent validé: ${data.agent_validated ? '✅' : '❌'}</p>
                    <p>Office soumis: ${data.office_submitted ? '✅' : '❌'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la récupération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
        resultCard.style.display = 'block';
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('statusResult');
        const resultCard = document.getElementById('statusResultCard');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
        resultCard.style.display = 'block';
    }
});
// Latest User Button
document.getElementById('getLatestUserBtn').addEventListener('click', async () => {
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/latest/user`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('latestUserResult');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Dernier utilisateur récupéré avec succès!</strong></p>
                    <p>ID: ${data.user_id}</p>
                    <p>Nom: ${data.full_name}</p>
                    <p>Email: ${data.email}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la récupération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('latestUserResult');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
    }
});
// Latest Idea Button
document.getElementById('getLatestIdeaBtn').addEventListener('click', async () => {
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/latest/idea`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('latestIdeaResult');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Dernière idée récupérée avec succès!</strong></p>
                    <p>ID: ${data.idea_id}</p>
                    <p>ID utilisateur: ${data.user_id}</p>
                    <p>Date de création: ${new Date(data.created_at).toLocaleString()}</p>
                    <p>Idée: ${data.raw_idea}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la récupération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('latestIdeaResult');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
    }
});
// Latest Summary Button
document.getElementById('getLatestSummaryBtn').addEventListener('click', async () => {
    showLoading();
    try {
        const response = await fetch(`${API_BASE_URL}/latest/summary`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        const data = await response.json();
        hideLoading();
        const resultElement = document.getElementById('latestSummaryResult');
        if (response.ok) {
            resultElement.innerHTML = `
                <div class="text-success">
                    <p><strong>Dernier résumé récupéré avec succès!</strong></p>
                    <p>ID: ${data.summary_id}</p>
                    <p>ID idée: ${data.idea_id}</p>
                    <p>Code CPC: ${data.cpc_code}</p>
                    <p>Titre: ${data.title}</p>
                    <p>Date de création: ${new Date(data.created_at).toLocaleString()}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        } else {
            resultElement.innerHTML = `
                <div class="text-accent">
                    <p><strong>Erreur:</strong> ${data.message || 'Erreur lors de la récupération'}</p>
                </div>
                <pre class="mt-2">${formatJson(data)}</pre>
            `;
        }
    } catch (error) {
        const result = handleApiError(error);
        const resultElement = document.getElementById('latestSummaryResult');
        resultElement.innerHTML = `
            <div class="text-accent">
                <p><strong>Erreur:</strong> ${result.message}</p>
            </div>
        `;
    }
});
// Refresh Button
document.getElementById('refreshBtn').addEventListener('click', () => {
    loadDashboardStats();
});
// Load dashboard stats
async function loadDashboardStats() {
    try {
        // This would normally fetch real data from your API
        // For now, we'll simulate some data
        // Simulate API calls with delays
        setTimeout(() => {
            document.getElementById('usersCount').textContent = '12';
            document.getElementById('ideasCount').textContent = '24';
            document.getElementById('summariesCount').textContent = '18';
            document.getElementById('proofsCount').textContent = '15';
            // Update activity table
            const activityTable = document.getElementById('activityTable');
            activityTable.innerHTML = `
                <tr>
                    <td>80b53706-c788-428e-b26a-50f68ef9c5dd</td>
                    <td>Utilisateur</td>
                    <td>${new Date().toLocaleString()}</td>
                    <td><span class="status-badge status-completed">Créé</span></td>
                </tr>
                <tr>
                    <td>4e82fc56-28f7-4084-bd86-d262352a6378</td>
                    <td>Idée</td>
                    <td>${new Date(Date.now() - 3600000).toLocaleString()}</td>
                    <td><span class="status-badge status-completed">Soumise</span></td>
                </tr>
                <tr>
                    <td>d99b5ac7-e93b-4fc4-b320-44b266388c53</td>
                    <td>Résumé</td>
                    <td>${new Date(Date.now() - 7200000).toLocaleString()}</td>
                    <td><span class="status-badge status-completed">Généré</span></td>
                </tr>
                <tr>
                    <td>tx_1234567890</td>
                    <td>Preuve</td>
                    <td>${new Date(Date.now() - 10800000).toLocaleString()}</td>
                    <td><span class="status-badge status-completed">Enregistrée</span></td>
                </tr>
            `;
        }, 1000);
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}
// Initialize the dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();
    // Check if backend is available
    fetch(`${API_BASE_URL}/health`)
        .then(response => {
            if (response.ok) {
                console.log('Backend is connected and healthy');
            } else {
                console.warn('Backend responded with non-OK status');
            }
        })
        .catch(error => {
            console.warn('Backend is not available:', error);
        });
});
function createParticles() {
    const container = document.getElementById('particles-container');
    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        // Taille aléatoire
        const size = Math.random() * 20 + 10;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        // Position aléatoire
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        particle.style.left = `${posX}%`;
        particle.style.top = `${posY}%`;
        // Animation delay aléatoire
        const delay = Math.random() * 15;
        particle.style.animationDelay = `${delay}s`;
        container.appendChild(particle);
    }
}
// Initialisation des particules
createParticles();