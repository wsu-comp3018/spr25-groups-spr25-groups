// [TEAM NOTE]: Manages local storage for app state.
// Later merge with global state management (Redux/Context).
export const App = {
  data: JSON.parse(localStorage.getItem("app") || "{}"),
  set(patch) {
    Object.assign(this.data, patch);
    localStorage.setItem("app", JSON.stringify(this.data));
  }
};
