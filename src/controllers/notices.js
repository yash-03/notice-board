import { getAllNotices, addNotice, updateNotice, deleteNotice } from "@/libs/notices";

export async function getAllNoticesController(req, res) {
    try {
        const notices = await getAllNotices();
        return res.status(200).json(notices);
    } catch (error) {
        console.error("Error fetching notices:", error);
        return res.status(500).json({ error: "Failed to fetch notices", details: error.message });
    }
}

export async function addNoticeController(req, res) {
    try {
        const { title, body, category, priority, publishDate, image } = req.body || {};
        if (!title || !body || !category || !priority) {
            return res.status(400).json({ error: "Title, body, category, and priority are required" });
        }

        const newNotice = {
            title,
            body,
            category,
            priority,
            publishDate: publishDate ? new Date(publishDate).toISOString() : new Date().toISOString(),
            image: image || ""
        };

        const createdNotice = await addNotice(newNotice);
        return res.status(201).json(createdNotice);
    } catch (error) {
        console.error("Error adding notice:", error);
        return res.status(500).json({ error: "Failed to create notice", details: error.message });
    }
}

export async function updateNoticeController(req, res) {
    try {
        const id = req.body?.id || req.query?.id;
        if (!id) {
            return res.status(400).json({ error: "Id is required" });
        }

        const { title, body, category, priority, publishDate, image } = req.body || {};
        const updatedNotice = {
            title,
            body,
            category,
            priority,
            publishDate: publishDate ? new Date(publishDate).toISOString() : undefined,
            image
        };

        const result = await updateNotice(id, updatedNotice);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Error updating notice:", error);
        return res.status(500).json({ error: "Failed to update notice", details: error.message });
    }
}

export async function deleteNoticeController(req, res) {
    try {
        const id = req.body?.id || req.query?.id;
        if (!id) {
            return res.status(400).json({ error: "Id is required" });
        }

        await deleteNotice(id);
        return res.status(200).json({ message: "Notice deleted successfully", id });
    } catch (error) {
        console.error("Error deleting notice:", error);
        return res.status(500).json({ error: "Failed to delete notice", details: error.message });
    }
}