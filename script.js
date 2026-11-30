const API_URL = 'https://feedback-hub-backend-dq5d.onrender.com/api/feedbacks';

const form = document.getElementById('feedback-form');
const nameInput = document.getElementById('name');
const messageInput = document.getElementById('message');
const submitButton = document.getElementById('submit-button');
const feedbackList = document.getElementById('feedback-list');
const feedbackCount = document.getElementById('feedback-count');
const formStatus = document.getElementById('form-status');
const charCount = document.getElementById('char-count');

let feedbacks = [];

messageInput.addEventListener('input', () => {
    charCount.textContent = `${messageInput.value.length} / 1000`;
});

function showEmptyState(title, description) {
    feedbackList.replaceChildren();

    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const icon = document.createElement('div');
    icon.className = 'empty-icon';
    icon.textContent = '✉';

    const heading = document.createElement('h3');
    heading.textContent = title;

    const paragraph = document.createElement('p');
    paragraph.textContent = description;

    empty.append(icon, heading, paragraph);
    feedbackList.appendChild(empty);
}

function renderFeedbacks() {
    feedbackList.replaceChildren();

    feedbackCount.textContent =
        `${feedbacks.length} ${feedbacks.length === 1 ? 'mensagem' : 'mensagens'}`;

    if (feedbacks.length === 0) {
        showEmptyState(
            'Ainda não há feedbacks',
            'Seja a primeira pessoa a compartilhar sua opinião!'
        );
        return;
    }

    feedbacks.forEach((feedback) => {
        const card = document.createElement('article');
        card.className = 'feedback-card';

        const author = document.createElement('div');
        author.className = 'feedback-author';

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = feedback.name.trim().charAt(0).toUpperCase();

        const details = document.createElement('div');

        const name = document.createElement('div');
        name.className = 'author-name';
        name.textContent = feedback.name;

        const date = document.createElement('div');
        date.className = 'feedback-date';
        date.textContent = feedback.created_at
            ? new Date(feedback.created_at).toLocaleString('pt-BR')
            : 'Agora mesmo';

        const message = document.createElement('p');
        message.className = 'feedback-message';
        message.textContent = feedback.message;

        details.append(name, date);
        author.append(avatar, details);
        card.append(author, message);

        feedbackList.appendChild(card);
    });
}

async function loadFeedbacks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Não foi possível carregar os feedbacks.');
        }

        const data = await response.json();

        feedbacks = Array.isArray(data)
            ? data
            : data.feedbacks || [];

        renderFeedbacks();

    } catch (error) {
        showEmptyState(
            'Não foi possível conectar',
            'Verifique se o servidor está funcionando e tente novamente.'
        );

        feedbackCount.textContent = '0 mensagens';
        console.error(error);
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
        formStatus.textContent = 'Preencha seu nome e sua mensagem.';
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Publicando...';
    formStatus.textContent = '';

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, message })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || 'Não foi possível publicar seu feedback.'
            );
        }

        const newFeedback = result.feedback || result;

        feedbacks.unshift(newFeedback);

        renderFeedbacks();

        form.reset();
        charCount.textContent = '0 / 1000';

        formStatus.textContent =
            'Seu feedback foi publicado com sucesso!';

    } catch (error) {
        formStatus.textContent = error.message;

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Publicar feedback →';
    }
});

loadFeedbacks();
