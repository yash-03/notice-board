import { getAllNotices, addNotice, updateNotice, deleteNotice } from "@/libs/notices";

export async function getAllNoticesController(req, res) {
    return res.status(200).json(await getAllNotices(req, res));
}

export async function addNoticeController(req, res) {
    const { title, body, category, priority, publishDate, image } = req.body;

    const newNotice = { title, body, category, priority, publishDate, image };

    await addNotice(newNotice);
    return res.status(201).json(newNotice);
}

export async function updateNoticeController(req, res) {
    const { id, title, body, category, priority, publishDate, image } = req.body;

    const updatedNotice = { id, title, body, category, priority, publishDate, image };

    await updateNotice(id, updatedNotice);
    return res.status(200).json(updatedNotice);
}

export async function deleteNoticeController(req, res) {
    const { id } = req.body;

    if (!id) {
        return res.status(400).json({ error: "Id is required" });
    }

    await deleteNotice(id);
    return res.status(200).json({ message: "Notice deleted successfully" });
}