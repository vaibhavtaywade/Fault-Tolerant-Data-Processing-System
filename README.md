# Fault-Tolerant Data Processing System

A robust, full-stack event ingestion system built with Next.js and MongoDB. This project implements key distributed systems patterns including idempotency, normalization, and fault tolerance as outlined in the technical internship requirements.

## Core Features

- **Idempotent Processing**: Uses MD5 hashing to create unique event fingerprints, ensuring the same data payload is never processed twice.
- **Data Normalization**: Automatically converts inconsistent source data (e.g., string-based numbers or timestamps) into a canonical format.
- **MongoDB Persistence**: Reliable storage of processed events with unique indexing for deduplication.
- **Real-time Monitoring**: A simplified dashboard to submit events and view live processing aggregates.
- **Fault Tolerance**: Designed to handle retries gracefully by identifying previously processed work via fingerprints.

## Prerequisites

- Node.js 18+ 
- MongoDB (Running locally on `localhost:27017` or a remote Atlas connection string)

## Installation

1. **Clone the repository** (or download the ZIP from the v0 interface).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment Variables**:
   Create a `.env` file in the root directory and add your MongoDB connection string:
   ```env
   MONGODB_URI=mongodb://localhost:27017/event_processor
   ```

## Running the Project

1. **Start the development server**:
   ```bash
   npm run dev
   ```
2. **Access the Dashboard**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `/app/api/events/route.ts`: Core backend logic for ingestion, deduplication, and normalization.
- `/lib/mongodb.ts`: MongoDB client configuration using the singleton pattern.
- `/app/page.tsx`: Simplified frontend for event submission and data visualization.
- `/hooks/`: Custom hooks for system simulation and data fetching.

## Technical Implementation Details

### Idempotency Logic
Every incoming request is hashed to create a `fingerprint`. Before processing, the system checks if a record with this fingerprint already exists in the `processed_events` collection. If it does, the system returns the existing record without performing any write operations.

### Normalization Layer
The system maps raw fields to a standard schema:
- `value`: Ensured to be a Float/Number.
- `timestamp`: Parsed into a standard ISO Date object.
- `metadata`: Sanitized and stored as a structured object.
