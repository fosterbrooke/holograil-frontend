export const formatDate = (dateString: string) => {
    const date = new Date(dateString);

    const formatter = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
    let formattedDate = formatter.format(date);

    formattedDate = formattedDate.replace(',', '').replace(/\//g, '-').replace(/ /g, ' ');

    return formattedDate;
}; 