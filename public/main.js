const socket = io();

const clientsTotal = document.getElementById('clients-total');
const nameTnput = document.getElementById('name-input');
const messageContainer = document.getElementById('message-container');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');

const messegeTone = new Audio('/beep.mp3');

messageForm.addEventListener('submit',(e) => {
    e.preventDefault();
    sendMessage();
})

socket.on('clients-total', (data) => {
    clientsTotal.innerText = `Total Users : ${data}`;
})

function sendMessage(){
    if(messageInput.value === '') return;

    const data = {
        name : nameTnput.value,
        message : messageInput.value,
        dateTime : new Date()
    }
    socket.emit('message',data);
    addMessageToUI(true,data);
    messageInput.value = '';
}

socket.on('chat-message',(data) => {
    addMessageToUI(false,data);
    messegeTone.play();
})

function addMessageToUI(isOwnMessage,data){
    clearFeedback();
    const element = `
        <li class="${isOwnMessage ? "message-right" : "message-left"}">
             <p class="message">
                ${data.message}
                <span>${data.name} • ${moment(data.dateTime).format('DD-MMM h:mm a')}</span>
            </p>
        </li>
    `
    messageContainer.innerHTML += element;
    scrollToBottom();
}

function scrollToBottom(){
    messageContainer.scrollTo(0, messageContainer.scrollHeight);
}


messageInput.addEventListener('keypress', (e) => {
    socket.emit('feedback', {
        feedback : `${nameTnput.value} is typing`
    });
})
messageInput.addEventListener('blur', (e) => {
    socket.emit('feedback', {
        feedback : ''
    });
})

socket.on('feedback', (data) => {
    clearFeedback();
    const element = `
            <li class="message-feedback">
                <p class="message" id="message">
                    ${data.feedback}
                </p>
            </li>
    `
    messageContainer.innerHTML += element;
})

function clearFeedback(){
    document.querySelectorAll('li.message-feedback').forEach(element => {
        element.parentNode.removeChild(element);
    })
}