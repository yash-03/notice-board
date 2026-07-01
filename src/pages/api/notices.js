import { getAllNoticesController, addNoticeController, updateNoticeController, deleteNoticeController } from "@/controllers/notices";

export default async function handler(req, res) {
    try {
        // GET request: return all notices
        if (req.method === "GET") {
            return await getAllNoticesController(req, res);
        }

        // POST request: create a new notice
        if (req.method === "POST") {
            return await addNoticeController(req, res);
        }

        // PUT request: update an existing notice
        if (req.method === "PUT") {
            return await updateNoticeController(req, res);
        }

        // DELETE request: delete a notice
        if (req.method === "DELETE") {
            return await deleteNoticeController(req, res);
        }

        // Other methods not allowed
        res.setHeader("Allow", ["GET", "POST", "PUT", "DELETE"]);
        return res.status(405).end(`Method ${req.method} Not Allowed`);
    } catch (error) {
        console.error("API Error in handler:", error);
        return res.status(500).json({ error: "Internal Server Error", details: error.message });
    }
}
