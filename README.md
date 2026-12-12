# 🚀 ReleaseRadar

**Automated YouTube Release Monitoring & Discord Notifications**

ReleaseRadar is an automated release monitoring system that tracks new YouTube uploads and instantly notifies a Discord channel. It combines an n8n automation workflow with a modern web dashboard to make release tracking simple and transparent.

Instead of manually checking a YouTube channel for new uploads, ReleaseRadar handles the process automatically — from detecting new videos to delivering notifications and maintaining release history.

## ✨ Features

- **Automated Monitoring:** Periodically checks a configured YouTube channel for new uploads.
- **Duplicate Prevention:** Uses video IDs to ensure the same release is not repeatedly notified.
- **Instant Discord Notifications:** Sends rich Discord embeds containing video details, thumbnails, and links.
- **Release History:** Stores successfully delivered releases in an n8n Data Table.
- **Dashboard:** Provides a centralized interface to view release history and automation information.
- **Activity Tracking:** Displays recorded releases and their delivery status.
- **Lightweight Architecture:** Uses n8n for automation without requiring a separate database server.

## 📸 Screenshots

### Dashboard Overview

<!-- Add your dashboard screenshot here -->

![ReleaseRadar Dashboard](docs/images/dashboard-overview.png)

### Release History

<!-- Add your release history screenshot here -->

![Release History](docs/images/release-history.png)

### Integrations

<!-- Add your integrations screenshot here -->

![Integrations](docs/images/integrations.png)

## ⚙️ How the n8n Automation Works

The core of ReleaseRadar is an automated n8n workflow that handles the complete release detection and notification process.

### Workflow Overview

The workflow follows these steps:

1. **Schedule Trigger:** Starts the monitoring process at configured intervals.
2. **Fetch YouTube RSS Feed:** Retrieves the latest uploads from the configured YouTube channel.
3. **XML Parsing:** Converts the RSS feed into structured data.
4. **Split Out:** Processes individual video entries.
5. **Data Normalization:** Extracts the video ID, title, channel name, URL, thumbnail, and publication date.
6. **Duplicate Detection:** Checks the n8n Data Table to determine whether the video has already been recorded.
7. **Discord Notification:** Builds and sends a rich embed for a new release.
8. **Store Release:** Records the successfully delivered notification in the Data Table.

Previously recorded videos are skipped, preventing duplicate notifications.

### Complete n8n Workflow

<!-- ADD YOUR FULL n8n WORKFLOW SCREENSHOT BELOW -->

![ReleaseRadar n8n Workflow](docs/images/n8n-workflow.png)

### Workflow Details

<!-- ADD A CLOSE-UP SCREENSHOT OF THE DUPLICATE DETECTION / DATA TABLE SECTION IF NEEDED -->

![Duplicate Detection](docs/images/duplicate-detection.png)

### Discord Notification

<!-- ADD A SCREENSHOT OF THE ACTUAL DISCORD NOTIFICATION -->

![Discord Notification](docs/images/discord-notification.png)

## 🏗️ Architecture

```mermaid
flowchart TD
    A[Schedule Trigger] --> B[Fetch YouTube RSS]
    B --> C[Parse XML]
    C --> D[Split Video Entries]
    D --> E[Normalize Video Data]
    E --> F{Already Recorded?}
    F -->|Yes| G[Skip Duplicate]
    F -->|No| H[Build Discord Embed]
    H --> I[Send Discord Notification]
    I --> J[Store Release in n8n Data Table]

    K[Web Dashboard] --> L[n8n Releases Webhook]
    L --> M[Read Release Data Table]
    M --> N[Return Release History]
    N --> K
```

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Automation | n8n |
| Release Source | YouTube RSS Feed |
| Notifications | Discord Webhooks |
| Data Storage | n8n Data Tables |

## 🚀 Getting Started

### Prerequisites

- Node.js 20.6 or later
- npm
- An n8n instance
- A YouTube channel ID
- A Discord server and webhook

### 1. Clone the Repository

```bash
git clone https://github.com/01koushal/Release-bot.git
cd Release-bot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=https://YOUR-N8N-DOMAIN
```

Use your n8n base URL without a trailing slash or `/webhook` path.

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
```

## 🔄 n8n Workflow Setup

1. Import `ReleaseRadar_n8nworkflow.json` into your n8n instance.
2. Configure the YouTube RSS feed with your channel ID.
3. Configure your Discord webhook in the notification HTTP Request node.
4. Ensure the `ReleaseRadar_Releases` Data Table is available.
5. Configure the workflow's releases webhook.
6. Activate the workflow.
7. Configure the dashboard API URL and ensure the n8n webhook is accessible from the frontend.

**Important:** The workflow export should use placeholders for credentials and webhook secrets. Configure private credentials directly inside n8n rather than committing them to GitHub.

## 🌐 Deployment

The frontend can be deployed using platforms that support React/Vite static sites, such as Render or Vercel.

For a production deployment:

- Build the frontend using `npm run build`.
- Publish the generated `dist` directory.
- Configure the n8n API URL.
- Configure the necessary CORS settings if the frontend calls n8n directly.
- Protect the releases endpoint before exposing it publicly. Do not place private credentials in frontend environment variables.

## 🔐 Security & Limitations

- This version is designed for a single configured YouTube channel and Discord destination.
- The dashboard reads release history from the n8n workflow.
- The current implementation uses n8n Data Tables rather than a separate database.
- The dashboard webhook must be secured appropriately before public use.
- Discord webhook credentials should remain private and must not be committed to the repository.

## 🎯 Project Goal

ReleaseRadar demonstrates how workflow automation and a modern web interface can work together to solve a practical problem.

It brings together scheduled monitoring, data processing, duplicate detection, notification delivery, and release-history visualization in one integrated application.

---

**Built with ❤️ using React, TypeScript, n8n, YouTube RSS, and Discord.**
