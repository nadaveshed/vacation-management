<template>
  <div id="app-container">
    <nav class="sidebar">
      <div class="sidebar-header">
        <h3>Vacation Mgr</h3>
      </div>
      <ul class="nav-links">
        <li>
          <router-link to="/requester" active-class="active">
            <span class="icon">📝</span> Requester
          </router-link>
        </li>
        <li>
          <router-link to="/validator" active-class="active">
            <span class="icon">👁️</span> Validator
          </router-link>
        </li>
      </ul>
    </nav>
    <div class="main-content">
      <header class="topbar">
        <div class="user-info">
          <span>Welcome, User</span>
        </div>
      </header>
      <main class="content-area">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
  background-color: #f3f4f6;
  color: #1f2937;
}

#app-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 240px;
  background-color: #2f4050;
  color: #a7b1c2;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 1.5rem;
  background-color: #233140;
  color: white;
  text-align: center;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 1.25rem;
}

.nav-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-links li {
  border-bottom: 1px solid #233140;
}

.nav-links a {
  display: flex;
  align-items: center;
  padding: 1rem 1.5rem;
  color: #a7b1c2;
  text-decoration: none;
  transition: all 0.2s;
}

.nav-links a:hover,
.nav-links a.active {
  color: white;
  background-color: #293846;
}

.nav-links a.active {
  border-left: 4px solid #1ab394;
}

.icon {
  margin-right: 0.75rem;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.topbar {
  background: white;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 2rem;
  box-shadow: 0 1px 4px rgba(0,0,0,0.05);
}

.content-area {
  flex: 1;
  overflow-y: auto;
  background-color: #f3f4f6;
}
</style>
