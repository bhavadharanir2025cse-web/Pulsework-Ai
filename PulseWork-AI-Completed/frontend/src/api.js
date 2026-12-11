import axios from "axios";
let apiURL=import.meta.env.VITE_API_URL;
const api= axios.create({
    baseURL: "http://localhost:3000/"
});
//runs before every request: attach the token if we have one
 api.interceptors.request.use((config)=>{
    const token=localStorage.getItem("token");
    if(token) config.headers.Authorization=`Bearer ${token}`;
    return config
 })

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new Event("auth:logout"));
        }
        return Promise.reject(error);
    }
);
 export default api;