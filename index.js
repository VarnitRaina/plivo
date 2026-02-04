require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const plivo = require('plivo');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
const AUTH_ID = process.env.PLIVO_AUTH_ID;
const AUTH_TOKEN = process.env.PLIVO_AUTH_TOKEN;
const PHONE_NUMBER = process.env.PLIVO_SOURCE_NUMBER;

if (!AUTH_ID || !AUTH_TOKEN) {
    console.warn("⚠️  WARNING: PLIVO_AUTH_ID or PLIVO_AUTH_TOKEN is missing in .env");
}

const client = new plivo.Client(AUTH_ID, AUTH_TOKEN);

app.get('/', (req, res) => {
    res.send('Plivo IVR Demo is running!');
});

//outbound call
app.post('/make-call', async (req, res) => {
    const { to } = req.body;

    if (!to) {
        return res.status(400).json({ error: 'Destination number "to" is required' });
    }

    // This URL will be hit by Plivo when the call is answered
    // IMPORTANT: specific domain will be needed (e.g., ngrok)
    const answerUrl = `${req.protocol}://${req.get('host')}/ivr/level1`;

    try {
        const response = await client.calls.create(
            PHONE_NUMBER, // From
            to,           // To
            answerUrl,    // Answer URL
            {
                answerMethod: 'POST',
            }
        );
        res.json({ message: 'Call initiated', callUuid: response.requestUuid });
    } catch (error) {
        console.error('Error making call:', error);
        res.status(500).json({ error: 'Failed to initiate call', details: error.message });
    }
});

// IVR Level 1: Language Selection
app.post('/ivr/level1', (req, res) => {
    const response = new plivo.Response();
    const getInput = response.addGetInput({
        action: `${req.protocol}://${req.get('host')}/ivr/level2`,
        method: 'POST',
        digitTimeout: 5,
        numDigits: 1,
        retries: 1
    });

    getInput.addSpeak('Welcome to Inspire Works. Press 1 for English. Press 2 for Spanish.');
    response.addSpeak('No input received. Goodbye.');

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

// IVR Level 2: Action Selection
app.post('/ivr/level2', (req, res) => {
    const digit = req.body.Digits;
    const response = new plivo.Response();

    if (digit === '1') {
        // English
        const getInput = response.addGetInput({
            action: `${req.protocol}://${req.get('host')}/ivr/action?lang=en`,
            method: 'POST',
            numDigits: 1
        });
        getInput.addSpeak('Press 1 to play a short audio message. Press 2 to connect to a live associate.');
    } else if (digit === '2') {
        // Spanish
        const getInput = response.addGetInput({
            action: `${req.protocol}://${req.get('host')}/ivr/action?lang=es`,
            method: 'POST',
            numDigits: 1
        });
        getInput.addSpeak('Presione 1 para escuchar un mensaje de audio. Presione 2 para conectar con un asociado.');
    } else {
        response.addSpeak('Invalid input. Goodbye.');
    }

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

// IVR Action Handler
app.post('/ivr/action', (req, res) => {
    const digit = req.body.Digits;
    const lang = req.query.lang || 'en';
    const response = new plivo.Response();

    if (digit === '1') {
        // Play Audio
        // Using a standard public MP3 for demo
        response.addPlay('https://s3.amazonaws.com/plivocloud/Trumpet.mp3');
    } else if (digit === '2') {
        // Forward Call
        response.addSpeak(lang === 'es' ? 'Conectando su llamada...' : 'Connecting your call...');
        // Forwarding to a placeholder number - replace with real number for testing if needed
        response.addDial({ callerId: process.env.PLIVO_SOURCE_NUMBER || '15555555555' }).addNumber('15555555555');
    } else {
        response.addSpeak(lang === 'es' ? 'Entrada inválida.' : 'Invalid input.');
    }

    res.set('Content-Type', 'text/xml');
    res.send(response.toXML());
});

// START SERVER
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
