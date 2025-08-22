## SaferTruck API

### Overview

Backend API for the  Safer Truck App.
This API serves as the backend for the Safer Truck MVP, providing the foundation for its core functionalities.


## Local Development:

1. Clone this project locally .

2. Create a .env File: In the project's root directory, create a .env file to store environment variables required for the API. Follow the .env.example template

3. Install Dependencies:
   Run `npm install`.

5. Start the Development Server:
   Run `npm run start:dev`.

## Running the Project with Docker ComposeRunning the Project with Docker Compose

1. Clone the Repository: As in local development, clone the project and navigate to the directory:

2. Start Services: Use Docker Compose to start all services, either in attached mode or detached mode:
    Attached mode : `docker compose up`
    Detached mode: `docker compose up -d`