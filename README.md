# Receipt Generator

A Django web application for registering mobile top-ups (recargas), managing customers, reviewing transaction history, and generating downloadable receipts.

## Features

- User authentication through Django's built-in authentication views.
- Dashboard with daily and monthly top-up totals, transaction counts, and customer totals.
- Registration of regular top-ups and bonus packages.
- Customer records created or reused by phone number.
- Transaction history with filters for customer, date range, top-up type, and amount, plus sorting.
- Customer list and customer transaction details.
- Receipt view with PDF download in the browser.

## Technology

- Python
- Django 5.2
- PostgreSQL 16
- Docker Compose
- HTML, CSS, and JavaScript

## Project structure

```text
.
├── config/                 # Django project configuration
├── recargas/               # Application: models, forms, views, URLs and templates
│   ├── migrations/
│   └── templates/
├── static/                 # CSS, JavaScript and image assets
├── .env.example            # Environment variable template
├── docker-compose.yml      # PostgreSQL service
├── manage.py
└── requirements.txt
```

## Local setup

### 1. Create and activate a virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
python -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and replace the example values, especially `DJANGO_SECRET_KEY` and `DB_PASSWORD`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

The Django settings load the `.env` file locally. The `.env` file is excluded from Git.

### 4. Start PostgreSQL

Make sure Docker Desktop or Docker Engine is running, then execute:

```bash
docker compose up -d
```

The database is exposed on port `5455` by default. The Django settings use the same default. If you change the port or database credentials in `.env`, keep the values consistent.

### 5. Apply migrations and create an administrator

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 6. Run the development server

```bash
python manage.py runserver
```

Open `http://127.0.0.1:8000/`.

## Tests and validation

The repository currently contains the default Django test module but no implemented automated test cases. No claim of automated test coverage is made.

Run Django's system checks with:

```bash
python manage.py check
```

## Security notes

- Never commit `.env` or real credentials.
- `DJANGO_SECRET_KEY` and database credentials should be unique and private in any deployed environment.
- `DJANGO_DEBUG` should be set to `False` outside local development.
- Configure `DJANGO_ALLOWED_HOSTS` for the actual hostnames before deployment.
- The included configuration is intended to make local evaluation reproducible; it is not a production deployment configuration.

## Scope of this portfolio preparation

The application code, data models, views, forms, templates, styles, scripts, and migration were preserved. Changes for public repository preparation were limited to environment-based configuration, Docker Compose environment variables, dependency documentation, and setup documentation.
