##**Appointhealth AI - Team 22a Large Team Project**

This application is an AI appointment booking system for healthcare settings, such as chiropractors.

Frontend: React JS
Backend: Django REST
AI: Tiny Llama hosted through azure
Database: PostgreSQL


## Installation
**Host the Backend**
1. To run the backend Django server for API calls, open a new terminal:
- run `pip install django djangorestframework django-cors-headers`
- run `pip install psycopg[binary]`
- run `pip install psycopg2-binary`
- run `pip install transformers torch`
- run `cd backend` 
- run `python manage.py runserver`
    
    a. Runs by default on _http://127.0.0.1:8000/_

**Host the Frontend**
2. To run the frontend React server, open a **NEW** terminal:  

- run `cd frontend`
- run `npm install @latest`
- run `npm install react-router`
- run `npm install react-router-dom`
- run `npm install recharts`
- run `npm install react-datepicker`
- run `npm install vitest`
- run `npm install @testing-library/user-event`
- run `npm run dev`
   
    a. Runs by default on _http://localhost:5173/_

**Database Setup**
1. Install Postregsql
2. Ensure it's running and open command
3. psql -U postgres
4. Enter password `postgres`
5. Create Database `CREATE DATABASE appointment_booker;`
6. Connect to the Database `\c appointment_booker`
7. Navigate to extensions in VSCode
8. Install Database Client by Weijan Chen
9. Create Connection
    - Select PostgreSQL
    - Name: Whatever you see fit e.g. `Appointment Booker`
    - Host: `127.0.0.1`
    - Username `postgres`
    - Password `postgres`
    - Port `5432'
    - Database `appointment_booker`
11. Run Migrations.sql
12. Run data.sql

[**Google Calendar Integration**](https://git.cardiff.ac.uk/c23041421/team-22a-large-team-project/-/wikis/Google-Calendar-Integration)
1. Ensure `.env` file in backend folder
2. Ensure `credentials.json` in Calendar Integration folder
{"installed":{"client_id":"","project_id":"lunaxdigitaltest","auth_uri":"https://accounts.google.com/o/oauth2/auth","token_uri":"https://oauth2.googleapis.com/token","auth_provider_x509_cert_url":"https://www.googleapis.com/oauth2/v1/certs","client_secret":"","redirect_uris":["http://localhost"]}}
3. pip install python-dotenv
4. pip install google_auth_oauthlib
5. pip install google-apu-python-client

[**Creating an Azure VM to host the AI platform**](https://git.cardiff.ac.uk/c23041421/team-22a-large-team-project/-/wikis/AI/Create-VM-and-install-AI-hugging-face-model)  
[**Connecting and editing the AI Model**](https://git.cardiff.ac.uk/c23041421/team-22a-large-team-project/-/wikis/AI/How-to-Connect-to-connect-and-Run-the-AI-API-Server)  
- To have he most up to date promt engineering, ensure `model_api.py` is uploaded to the VM.
- This can be found at: `backend/ai/model_api.py`
    - [Editing the file in git WILL NOT update the VM, it has to be edited through Nano or Vim](https://git.cardiff.ac.uk/c23041421/team-22a-large-team-project/-/wikis/AI/How-to-Connect-to-connect-and-Run-the-AI-API-Server).
    - Prompt engineering history can be found [here](https://git.cardiff.ac.uk/c23041421/team-22a-large-team-project/-/wikis/AI/Prompt-Engineering)
**Email **
1. Add login and password to `.env` file
EMAIL_HOST_USER = ""
EMAIL_HOST_PASSWORD = ""


*Admin Login details*
Email: lunax.digital@email.com
Password: Lunaxdigi123

*Clinic Login details*
Email: rachel.thomas@cardiffclinic.com
Password: Cardiffclinic123


***

# Editing this README

When you're ready to make this README your own, just edit this file and use the handy template below (or feel free to structure it however you want - this is just a starting point!). Thanks to [makeareadme.com](https://www.makeareadme.com/) for this template.

## Suggestions for a good README

Every project is different, so consider which of these sections apply to yours. The sections used in the template are suggestions for most open source projects. Also keep in mind that while a README can be too long and detailed, too long is better than too short. If you think your README is too long, consider utilizing another form of documentation rather than cutting out information.

## Name
Choose a self-explaining name for your project.

## Description
Let people know what your project can do specifically. Provide context and add a link to any reference visitors might be unfamiliar with. A list of Features or a Background subsection can also be added here. If there are alternatives to your project, this is a good place to list differentiating factors.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
