import { Image, StyleSheet, Text, TouchableOpacity, View, ImageBackground, Animated, } from 'react-native';
import React, { useState, useEffect, useContext, useCallback } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import FAIcon from 'react-native-vector-icons/FontAwesome';
import SLIcon from 'react-native-vector-icons/SimpleLineIcons';
import * as Progress from 'react-native-progress';
import MyContext from '../screens/MyContext';


const StatusHeader = ({ counter, navigation, statusData, length, }) => {
    const [progress, setProgress] = useState(0);
    const { setCurrentIndex } = useContext(MyContext);
    // console.log(length, ' infullllllllllllllllllllllllllllllllllllllllllllllllllllllllll');

    // const ProgressBarRow = ({ length, counterProgress }) => {
    //     const progressBars = [];

    //     useEffect(() => {
    //         const interval = setInterval(() => {
    //             if (progress < 1) {
    //                 setProgress(prevProgress => prevProgress + 0.1);
    //             } else {
    //                 setProgress(0);
    //             }
    //         }, 100);

    //         return () => clearInterval(interval);
    //     }, [progress]);


    //     for (let i = 0; i < length; i++) {
    //         // const counter = // Calculate your progress value for each bar here;
    //         const width = 380 / length;

    //         progressBars.push(
    //             <Progress.Bar
    //                 key={i}
    //                 progress={i === 0 ? progress : 0}
    //                 width={width}
    //                 height={0.5}
    //                 color='white'
    //                 animated={true}
    //             />
    //         );
    //     }

    //     return (
    //         <View style={{ flexDirection: 'row', marginHorizontal: 8, justifyContent: 'space-evenly' }}>
    //             {progressBars}
    //         </View>
    //     );
    // };

    const ProgressBarRow = ({ length }) => {
        const [progressArray, setProgressArray] = useState(Array.from({ length }, () => 0));
        const width = 320 / length;

        useEffect(() => {
            const interval = setInterval(() => {
                setProgressArray(prevProgressArray => {
                    const newProgressArray = [...prevProgressArray];
                    const firstNonCompleteIndex = newProgressArray.findIndex(progress => progress < 1);

                    if (firstNonCompleteIndex !== -1) {
                        newProgressArray[firstNonCompleteIndex] += 0.05;
                    }

                    return newProgressArray;
                });
            }, 100);

            return () => clearInterval(interval);
        }, []);

        useEffect(() => {
            const isAllComplete = progressArray.every(progress => progress >= 1);

            if (isAllComplete) {
                // clearInterval(interval); // Stop the interval
                navigation.goBack(); // Perform navigation
            }
        }, [progressArray, navigation]);

        const progressBars = progressArray.map((progress, index) => (
            <Progress.Bar
                key={index}
                progress={progress}
                width={width}
                height={0.5}
                color='white'
                animated={false} // Disable animation for clarity
            />
        ));

        return (
            <View style={{ flexDirection: 'row', marginHorizontal: 8, justifyContent: 'space-evenly' }}>
                {progressBars}
            </View>
        );
    };

    return (
        // <View style={{position: 'absolute', paddingTop: 12, backgroundColor: '', width: '100%'}}>
        //     {/* <View style={{backgroundColor: 'white', height: 2}}/> */}
        //     <Progress.Bar progress={counter} width={null} height={0.5} color='white' animated={true} />
        //     {/* <Animated.View style={[styles.bar, { width: progress }]} /> */}
        //     <View style={styles.container}>
        //         <View style={styles.containerLeft}>
        //             <TouchableOpacity onPress={() => navigation.goBack()}>
        //                 <Icon name="arrow-back" size={30} color="#fff" />
        //             </TouchableOpacity>
        //             <Image style={styles.imageStyle} source={{ uri: statusData.photoUrl }} />
        //             <View>
        //                 <Text style={styles.nameText}>{statusData.name}</Text>
        //                 <Text style={[styles.nameText, { fontSize: 12 }]}>47 minutes ago</Text>
        //             </View>

        //         </View>
        //         <View style={styles.containerRight}>
        //             <TouchableOpacity onPress={() => {

        //             }}>

        //                 <SLIcon name="options-vertical" size={20} color={'#fff'} />

        //             </TouchableOpacity>
        //         </View>
        //     </View>
        // </View>


        <>
            {/* <View style={{backgroundColor: 'white', height: 2}}/> */}
            {/* <Progress.Bar progress={counter} width={null} height={0.5} color='white' animated={true} /> */}

            {/* <View style={{ flexDirection: 'row', marginHorizontal: 8, justifyContent: 'space-evenly' }}>
                <Progress.Bar progress={counter} width={90} height={0.5} color='white' animated={true} /> 
                <Progress.Bar progress={counter} width={90} height={0.5} color='white' animated={true} />
                <Progress.Bar progress={counter} width={90} height={0.5} color='white' animated={true} />
            </View> */}

            {/* <ProgressBarRow length={length} counterProgress={counter} />' */}
            {/* <ProgressBarRow length={length} /> latest */}
            {/* <Animated.View style={[styles.bar, { width: progress }]} /> */}
            <View style={styles.container}>
                <View style={styles.containerLeft}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={30} color="#fff" />
                    </TouchableOpacity>
                    <Image style={styles.imageStyle} source={{ uri: statusData.photoURL }} />
                    <View>
                        <Text style={styles.nameText}>{statusData.name}</Text>
                        <Text style={[styles.nameText, { fontSize: 12 }]}>47 minutes ago</Text>
                    </View>

                </View>
                <View style={styles.containerRight}>
                    <TouchableOpacity onPress={() => {

                    }}>

                        <SLIcon name="options-vertical" size={20} color={'#fff'} />

                    </TouchableOpacity>
                </View>
            </View>
        </>
    )
}


const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 75,
        paddingHorizontal: '2%',
        // backgroundColor: Colors.primary,
    },
    containerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    containerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    nameText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '500',
    },
    imageStyle: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    callComponent: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        padding: 16,
        borderTopWidth: 1,
        borderColor: '#ccc',
    },
    calleeName: {
        fontSize: 18,
        fontWeight: '500',
        marginBottom: 8,
    },
    callButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    acceptButton: {
        backgroundColor: 'green',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    rejectButton: {
        backgroundColor: 'red',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});


export default StatusHeader;