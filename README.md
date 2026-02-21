# GEGAS Monitoring System Frontend

GEGAS (Genset Bertenaga Gas dengan Sistem Monitoring Cerdas) is a web-based IoT monitoring and remote-control platform designed to supervise the operational parameters of gas-powered generator sets in real-time. 

This repository contains the frontend User Interface (UI) components and layouts of the GEGAS Monitoring System. It has been extracted for demonstrative and portfolio purposes. Sensitive architectural, backend, and cryptographic (Blockchain) algorithms have been intentionally excluded from this public release.

## Tech Stack
- Frontend Framework: React (TypeScript)
- Build Tool: Vite
- Styling: Tailwind CSS
- State Management/Auth: Firebase (SDK Configurations Excluded)

## Core Features Displayed
1. Real-time Dashboard UI Components: Visualizes 8 key generator parameters (Voltage, Current, Power, Frequency, Hose Pressure, Gas Pressure, Battery Capacity, Battery Temperature).
2. Interactive Parameter Charts: Line charts rendering historical performance trends.
3. Control Interface Layouts: UI for initiating remote start/stop operations with safety confirmation dialogs.
4. Historical Data Tables: Interfaces for viewing and exporting operational logs.
5. Blockchain Validation UI: Visualization of SHA-256 data integrity checks against the Ethereum Sepolia testnet.
6. Theme Management: Built-in support for Dark/Light mode customization.

## Disclaimer
This is a partial source code release intended to demonstrate UI/UX implementation and frontend structuring. It is not intended to be a fully executable project straight from clone due to the omission of `.env` variables and backend connectivity configurations (`firebaseConfig`, `services`).

## Usage Requirement
If you intend to run this interface in a local environment for visualization:
1. Ensure Node.js is installed.
2. Run `npm install` to install dependencies.
3. You will need to implement your own mock data services or connect it to your own backend/Firebase instance to bypass the intentionally missing `services/` logic.
4. Run `npm run dev` to start the development server.

## Copyright
Copyright (c) 2026 Rey Gasta Isrofiasrory & Team. All Rights Reserved.
This interface is developed as part of an academic project at Universitas Negeri Malang. Unauthorized reproduction, distribution, or reverse-engineering of the complete operating system is strictly prohibited.
