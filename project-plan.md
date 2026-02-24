# 📘 Project Plan  
## Emerging Tech Skill Intelligence Dashboard  
**Author:** Babiyew Zewdie  

---

## 🎯 Project Goal

Develop a modular front-end web application that enables users to log study sessions, calculate weekly performance metrics, and evaluate learning goals using persistent client-side storage.

---

## 📌 Problem Statement

Learners often lack structured tools to monitor and measure skill development. Without clear tracking and performance analytics, evaluating progress and maintaining consistency becomes difficult.

This project provides a centralized dashboard that converts study sessions into measurable performance insights.

---

## 📌 Functional Requirements

- Add study sessions
- View session logs
- Calculate weekly performance metrics
- Group sessions by category
- Create and track learning goals
- Persist data after browser refresh
- Reset stored data

---

## 📌 Non-Functional Requirements

- Responsive layout across devices
- Clean and simple user interface
- Modular JavaScript structure
- Maintainable and organized code
- Minimal console errors
- Clear documentation

---

## 🏗 Architecture Approach

### Separation of Responsibilities

- **HTML** → Application structure  
- **CSS** → Styling and layout  
- **JavaScript** → Application logic  
- **localStorage** → Client-side data persistence  

### JavaScript Module Responsibilities

- `storage.js` → Data management
- `utils.js` → Shared utility functions
- `dashboard.js` → Metrics and aggregation logic
- `add.js` → Session input handling
- `log.js` → Session rendering
- `goals.js` → Goal tracking logic

---

## 🔄 Data Flow

User Input  
→ Event Listener  
→ Validation  
→ localStorage Storage  
→ Data Aggregation  
→ Dynamic DOM Rendering  

---

## 🧪 Testing Plan

### Functional Testing

- Validate session creation
- Verify dashboard updates dynamically
- Confirm Study Log rendering accuracy
- Test goal progress calculations
- Confirm persistence after refresh
- Validate reset functionality

### Technical Testing

- Inspect browser console for errors
- Verify modular file loading
- Confirm responsive layout behavior
- Test application using local server

---

## ✅ Capstone Criteria Mapping

✔ Multi-page web application  
✔ DOM manipulation  
✔ Event-driven programming  
✔ Persistent client-side storage  
✔ Modular file organization  
✔ Responsive UI design  
✔ Clear documentation and testing steps  

---

## 🎓 Final Assessment

The project satisfies capstone requirements and demonstrates structured front-end development practices, modular architecture, and effective data handling.