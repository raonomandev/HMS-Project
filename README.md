# MediFlow HMS Frontend

A responsive React + TypeScript Hospital Management System frontend prepared for Django REST Framework integration.

## Included working UI flows
- Dashboard with live local data
- Patient CRUD (create, edit, delete, search)
- Doctor CRUD (create, edit, delete, search/filter)
- Appointment create/edit/delete + calendar navigation
- Medical record creation and detail view
- Prescription creation/search
- Billing/invoice creation and revenue totals
- Messages creation
- Notifications and mark-all-read
- Settings with persistent preferences and demo reset
- LocalStorage persistence so refreshes keep demo data

## Run
```bash
npm install
npm run dev
```

The frontend uses mock/localStorage data intentionally. Replace the context actions with your Django REST API calls when the backend is ready.
