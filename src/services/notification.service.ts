import { fetchAPI } from "../utils/api";

export const getNotificationById = async (user_id: string) => {
    try {
        return await fetchAPI(`/notification/${user_id}`, {
            method: 'GET',
        });
    } catch (error) {
        console.error('Error while fetching notifications ', error);
        throw error;
    }
}

export const getNotificationForAdmin = async () => {
    try {
        return await fetchAPI(`/notification/admin/all`, {
            method: 'GET',
        });
    } catch (error) {
        console.error('Error while fetching notifications ', error);
        throw error;
    }
}

export const markNotificationAsRead = async (id: string) => {
    try {
        return await fetchAPI(`/notification/${id}/read`, {
            method: 'PATCH',
        });
    } catch (error) {
        console.error(`Error marking notification ${id} as read`, error);
        throw error;
    }
};

export const markNotificationAsDone = async (id: string) => {
    try {
        return await fetchAPI(`/notification/${id}/done`, {
            method: 'PATCH',
        });
    } catch (error) {
        console.error(`Error marking notification ${id} as done`, error);
        throw error;
    }
};