# Plivo IVR Assignment

## Overview
This is a Node.js application that demonstrates a multi-level IVR system using the Plivo API. It allows users to initiate an outbound call which presents a menu for language selection, followed by options to play audio or forward the call.

## Features
- **Outbound Call**: Initiate calls via a web UI.
- **Level 1 IVR**: Language selection (English/Spanish).
- **Level 2 IVR**: Action selection (Play Audio / Connect to Associate).
- **Action Handling**: Plays MP3 or forwards call based on selection.

## Prerequisites
- Node.js installed.
- A Plivo account with `AUTH_ID` and `AUTH_TOKEN`.
- A Plivo phone number (Source Number).
- `ngrok` (or similar) to expose the local server to Plivo's webhooks.

## Setup

1.  **Clone the repository**:
    ```bash
    git clone <repository_url>
    cd plivo-assignment
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    Create a `.env` file in the root directory (copy from `.env.example` if available) and add your credentials:
    ```env
    PLIVO_AUTH_ID=your_auth_id
    PLIVO_AUTH_TOKEN=your_auth_token
    PLIVO_SOURCE_NUMBER=your_source_number
    PORT=3000
    ```

4.  **Expose Localhost**:
    Run ngrok to forward port 3000:
    ```bash
    ngrok http 3000
    ```
    Note the https URL generated (e.g., `https://1234.ngrok.io`).

5.  **Run the Server**:
    ```bash
    node index.js
    ```

6.  **Configure Plivo**:
    - Ensure your answer URL for the outbound call points to your ngrok URL (`/ivr/level1` is handled automatically by the code's `answerUrl` parameter, so the server needs to know its public hostname. *Self-correction: The current code calculates `answerUrl` using `req.get('host')`. When triggering the call from the UI accessed via the ngrok URL, this works automatically.*)
    - **Important**: Access the web UI using the **ngrok URL** (e.g., `https://1234.ngrok.io`), NOT `localhost:3000`. This ensures the `answerUrl` sent to Plivo is publicly accessible.

## Usage

1.  Open the web UI: `https://<your-ngrok-id>.ngrok.io`
2.  Enter the destination phone number (e.g., `+15555555555`).
3.  Click **Make Call**.
4.  Answer the call.
5.  **Level 1**: Press 1 (English) or 2 (Spanish).
6.  **Level 2**:
    - Press 1 to hear audio.
    - Press 2 to forward the call.

## Project Structure
- `index.js`: Main server file containing API endpoints and IVR logic.
- `public/index.html`: Web interface for triggering calls.
