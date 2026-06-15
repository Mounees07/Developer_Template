# Academics ERP - Module Developer Guide & Boilerplate

Welcome! This folder contains standard boilerplate templates and guidelines to help you build and integrate new modules into the Academics ERP project. Follow these patterns to keep our codebase consistent and clean.

---

## 📂 Folder Contents
- 📄 **`database_schema.sql`**: Core SQL definitions for `users`, `master_departments`, `academic_courses`, `roles`, `menus`, and `role_menus`.
- 📁 **`backend/`**: Express boilerplate controller and routing.
- 📁 **`frontend/`**: React functional component template using Tailwind CSS, including loading/submitting states, message alerts, form handling, and demo-mode fallbacks.

---

## 🛠️ Step 1: Set Up Your Database
1. Use the schemas provided in [database_schema.sql](database_schema.sql) as your guide for common system tables.
2. If your new module requires a new table, create a SQL migration file in the `server/migrations` folder (e.g. `create_my_module_table.sql`).
3. You can execute migrations locally using the run script:
   ```bash
   cd server
   node run-migration.js create_my_module_table.sql
   ```

---

## 🚀 Step 2: Implement Backend API
1. **Create Controller**:
   - Copy [sampleController.js](backend/sampleController.js) to `server/controllers/your_module/your_moduleController.js`.
   - Update table names, variables, and database query fields.
   - **Important**: Always release database connections in a `finally` block to prevent connection leaks!

2. **Create Routes**:
   - Copy [sampleRoutes.js](backend/sampleRoutes.js) to `server/routes/your_module/your_moduleRoutes.js`.
   - Link endpoints to your newly created controller functions.

3. **Register Route in API**:
   - Import and add your routes in `server/routes/apiRoutes.js`:
     ```javascript
     const yourModuleRoutes = require('./your_module/your_moduleRoutes');
     // ...
     router.use('/your-module-endpoint', yourModuleRoutes);
     ```

---

## 💻 Step 3: Implement Frontend UI
1. **Create React Page**:
   - Copy [SampleModule.jsx](frontend/SampleModule.jsx) to `client/src/pages/your_module/YourModulePage.jsx`.
   - Adjust page headings, form input elements, and API fetch paths to match your backend endpoints.
   
2. **Register Route in Frontend**:
   - Import your component inside `client/src/App.jsx`.
   - Add a `<Route>` within the page routing structure.
   - Add a navigation option inside the sidebar/dashboard menus matching your configuration.
   
---

## 🎨 Best Practices to Remember
- **Consistent Responses**: Always return responses matching `{ success: true, data: [...] }` or `{ success: false, message: '...' }`.
- **Loading & Error States**: Keep components responsive. Use loaders when communicating with APIs and display error alerts gracefully.
- **Transactions**: For operations writing to multiple tables, always wrap operations in `await connection.beginTransaction()` and `await connection.commit()`. Remember to trigger `await connection.rollback()` in the `catch` block!
