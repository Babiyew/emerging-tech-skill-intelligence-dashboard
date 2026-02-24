# 🚀 Emerging Tech Skill Intelligence Dashboard
### Capstone Project  
**Author:** Babiyew Zewdie  

---

## 📌 Overview

The Emerging Tech Skill Intelligence Dashboard is a multi-page front-end web application that enables users to log study sessions, analyze weekly learning progress, and track goal completion.

The project demonstrates modular JavaScript design, DOM manipulation, event-driven programming, and persistent client-side storage using localStorage.

---

## ✨ Key Features

- Multi-page navigation (Dashboard, Add Session, Study Log, Goals)
- Dynamic DOM updates
- Weekly performance calculations
- Category-based time tracking
- Goal progress evaluation
- Persistent data storage (localStorage)
- Load sample sessions
- Reset stored data
- Responsive design using Bootstrap

---

## 🎨 Design Inspiration

The UI layout and structure were inspired by modern dashboard patterns
from Bootstrap documentation and Figma Community templates.

---

## 🛠 Technologies Used

- HTML5  
- CSS3  
- Bootstrap 5  
- Vanilla JavaScript (ES6)  
- localStorage API  
- Node (`npx serve`)  

---

## 🏗 Project Structure

```
├── index.html
├── pages/
│   ├── add.html
│   ├── log.html
│   └── goals.html
├── js/
│   ├── storage.js
│   ├── utils.js
│   ├── dashboard.js
│   ├── add.js
│   ├── log.js
│   └── goals.js
├── css/
│   └── styles.css
├── favicon.png
├── README.md
└── project-plan.md
```

JavaScript files are modular and separated by responsibility.

For detailed planning and requirement mapping, see:  
👉 **[Project Plan](./project-plan.md)**

---

▶️ How To Run

1. Make sure Node.js is installed on your system.

2. Open a terminal inside the project folder.

3. Run:

npx serve

4. Open in browser:

http://localhost:3000
 
⚠ Do not use `file://`.

---

## 🧪 How To Test

1. Open Dashboard → Verify statistics load.
2. Click **Load Sample Sessions** → Confirm values update.
3. Go to **Add Session** → Add a new entry.
4. Open **Study Log** → Confirm the session appears.
5. Refresh browser (F5) → Confirm data persists.
6. Add a goal → Confirm progress updates.
7. Click **Reset Sessions** → Confirm data clears.

---

## 🛠 Troubleshooting

- Ensure using `http://localhost:3000`
- Open DevTools (Ctrl + Shift + I) to check Console
- Hard refresh using `Ctrl + F5`
- Restart server if needed:
  ```
  Ctrl + C
  npx serve
  ```
- Confirm JS files are inside `js/`
- Confirm `favicon.png` is in project root

---

## ✅ Capstone Requirements Met

✔ Multi-page application  
✔ DOM manipulation  
✔ Event listeners  
✔ Persistent client-side storage  
✔ Modular JavaScript structure  
✔ Responsive design  
✔ Clear documentation  
✔ Testing instructions included  

---

## 🚀 Future Improvements

- Add user authentication and profile management
- Integrate a backend database (Node + Express + MongoDB)
- Add data visualization charts using Chart.js
- Export study logs to CSV
- Implement dark mode toggle
- Deploy to a public hosting platform (Render / Netlify)

---

## 🎓 Final Status

Project completed successfully.  
All required features implemented.  
Fully tested and ready for submission and GitHub publication.