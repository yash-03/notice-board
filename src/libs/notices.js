const notices = [];

export async function getAllNotices() {
    return notices;
}

export async function addNotice(notice) {
    notices.push({ ...notice, id: Date.now().toString() });
    return notice;
}

export async function updateNotice(id, notice) {
    const updatedNotices = notices.map((n) => (n.id === id ? notice : n));
    return updatedNotices;
}

export async function deleteNotice(id) {
    const updatedNotices = notices.filter((notice) => notice.id !== id);
    return true;
}