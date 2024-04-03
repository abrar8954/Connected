import moment from "moment";
import { useEffect, useState } from "react";
import { Text } from "react-native";

export const TimeAgo = ({ timestamp }) => {
    const [relativeTime, setRelativeTime] = useState('');
    console.log(timestamp,'timestamp---',relativeTime)

    useEffect(() => {
        const interval = setInterval(() => {
            const now = moment();
            const time = moment(timestamp);
            const diffInSeconds = now.diff(time, 'seconds');

            let newRelativeTime = '';

            if (diffInSeconds < 60) {
                newRelativeTime = 'just now';
            } else if (diffInSeconds < 3600) {
                const minutes = Math.floor(diffInSeconds / 60);
                newRelativeTime = `${minutes} min ago`;
            } else if (diffInSeconds < 86400) {
                const hours = Math.floor(diffInSeconds / 3600);
                newRelativeTime = `${hours} hours ago`;
            } else {
                const days = Math.floor(diffInSeconds / 86400);
                newRelativeTime = `${days} days ago`;
            }

            setRelativeTime(newRelativeTime);
        }, 1000); // Update every minute

        return () => {

            // setTimingToFirebase();
            clearInterval(interval);
        };
    }, [timestamp]);

    // console.log('relativeTime: ----', relativeTime);
    return <Text style={{
        fontSize: 18,
        fontWeight: '400',
        color: '#7A7E81',
        marginLeft: '2%',
    }}>{relativeTime}</Text>;
};
