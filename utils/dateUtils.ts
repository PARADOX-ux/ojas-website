export const getNextSevenDays = (): Date[] => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);
        days.push(futureDate);
    }
    return days;
};

export const formatDateKey = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

export const formatDay = (date: Date, index: number): string => {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'long' });
};
