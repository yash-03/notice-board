import { getAllNoticesController, addNoticeController, updateNoticeController, deleteNoticeController } from "@/controllers/notices";

export default function handler(req, res) {
    // GET request: return all notices
    if (req.method === "GET") {
        getAllNoticesController(req, res);
    }

    // POST request: create a new notice
    if (req.method === "POST") {
        addNoticeController(req, res);
    }

    if (req.method === "PUT") {
        updateNoticeController(req, res);
    }

    if (req.method === "DELETE") {
        deleteNoticeController(req, res);
    }

    // Other methods not allowed
    res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
}
