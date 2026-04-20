# ResumeAI Pro — Developer Makefile
# Usage: make <target>

.PHONY: help install dev-backend dev-frontend migrate test docker-up docker-down clean

help:
	@echo ""
	@echo "  ResumeAI Pro — Make Commands"
	@echo "  ─────────────────────────────────────────"
	@echo "  make install        Install all dependencies"
	@echo "  make dev-backend    Start Django dev server"
	@echo "  make dev-frontend   Start React dev server"
	@echo "  make migrate        Run Django migrations"
	@echo "  make test           Run backend tests"
	@echo "  make docker-up      Start all services via Docker"
	@echo "  make docker-down    Stop Docker services"
	@echo "  make shell          Django shell"
	@echo "  make superuser      Create Django superuser"
	@echo "  make clean          Remove cache files"
	@echo ""

install:
	@echo "Installing backend dependencies..."
	cd backend && python -m venv venv && . venv/bin/activate && pip install -r requirements.txt
	@echo "Installing frontend dependencies..."
	cd frontend && npm install
	@echo "✓ All dependencies installed"

dev-backend:
	cd backend && . venv/bin/activate && python manage.py runserver 0.0.0.0:8000

dev-frontend:
	cd frontend && npm start

migrate:
	cd backend && . venv/bin/activate && python manage.py migrate

makemigrations:
	cd backend && . venv/bin/activate && python manage.py makemigrations

test:
	cd backend && . venv/bin/activate && python manage.py test --verbosity=2

shell:
	cd backend && . venv/bin/activate && python manage.py shell

superuser:
	cd backend && . venv/bin/activate && python manage.py createsuperuser

collectstatic:
	cd backend && . venv/bin/activate && python manage.py collectstatic --noinput

docker-up:
	docker-compose up --build -d
	@echo "✓ Services started"
	@echo "  Frontend: http://localhost:3000"
	@echo "  Backend:  http://localhost:8000"
	@echo "  Admin:    http://localhost:8000/admin"

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f

docker-migrate:
	docker-compose exec backend python manage.py migrate

docker-shell:
	docker-compose exec backend python manage.py shell

clean:
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -name "*.pyc" -delete 2>/dev/null || true
	find . -name ".DS_Store" -delete 2>/dev/null || true
	@echo "✓ Cache files removed"

lint-backend:
	cd backend && . venv/bin/activate && python -m flake8 . --max-line-length=120 --exclude=venv,migrations

build-frontend:
	cd frontend && npm run build

demo-user:
	cd backend && . venv/bin/activate && python manage.py create_demo_user
