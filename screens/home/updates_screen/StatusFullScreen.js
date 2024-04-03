import { Image, StyleSheet, Text, TouchableOpacity, View, ImageBackground, Animated, FlatList, Dimensions, } from 'react-native';
import React, { useState, useEffect, useContext } from 'react';
// import Icon from 'react-native-vector-icons/Ionicons';
// import FAIcon from 'react-native-vector-icons/FontAwesome';
import SLIcon from 'react-native-vector-icons/SimpleLineIcons';
import * as Progress from 'react-native-progress';
import StatusHeader from '../../../components/StatusHeader';
import Video from 'react-native-video';
import { fetchAllSignedUpUsers, fetchMyStatus, fetchStatusSeen, fetchStatusSeenUnSeen, fetchStatusUnSeen, statusView } from '../../../utils/helper';
import MyContext from '../../MyContext';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { Icon } from '@rneui/themed';
import { TimeAgo } from '../../../components/reusable_components/TimeAgo';
import Modal from 'react-native-modal';

const StatusFullScreen = ({ route, navigation }) => {
    const statusData = route.params.data;
    const screenType = route.params.screenType;
    const flatlistName = route.params.flatlistName;
    const [oneUserAllStatus, setOneUserAllStatus] = useState('');
    const [tempSelectIndex, setTempSelectIndex] = useState(0);
    const windowWidth = Dimensions.get('window').width;
    const windowHeight = Dimensions.get('window').height;
    const { currentIndex, setCurrentIndex, friends } = useContext(MyContext);
    const [modalVisible, setModalVisible] = useState(false);
    const [allUsersData, setAllUsersData] = useState([]);
    // console.log(statusData, '---------------------oneUserAllStatus');

    const [progressArray, setProgressArray] = useState(Array.from({ length: statusData?.length }, () => 0));
    const width = 320 / statusData?.length;
    // const [progress, setProgress] = useState(new Animated.Value(0));

    // useEffect(() => {
    //     Animated.timing(progress, {
    //         toValue: 75,
    //         duration: 2000,
    //         useNativeDriver: true
    //     }).start();
    // }, []);

    // const [progress, setProgress] = useState(0);

    // const handlePress = () => {
    //   setProgress((prevProgress) => prevProgress + 0.1);
    // };

    // useEffect(() => {
    //     handlePress()
    // }, [])

    const [counter, setCounter] = useState(0);

    // useEffect(() => {
    //     // Define a function to be called at regular intervals
    //     let intervalFunction;
    //     // Set up the interval (e.g., every 1000 milliseconds or 1 second)
    //     let intervalId;

    //     if (statusData.type == 'photo') {
    //         intervalFunction = () => {
    //             setCounter(prevCounter => prevCounter + 0.2);
    //         };


    //         intervalId = setInterval(intervalFunction, 1000);
    //     } else {
    //         intervalFunction = () => {
    //             setCounter(prevCounter => prevCounter + 0.2);
    //         };


    //         intervalId = setInterval(intervalFunction, 4000);
    //     }

    //     // Clean up the interval when the component is unmounted
    //     return () => clearInterval(intervalId);
    // }, []);

    useEffect(() => {
        // console.log('counter: ', counter);
        if (counter == 1) {
            navigation.goBack();
        }
    }, [counter]);


    useEffect(() => {
        // Use an asynchronous function to fetch and set the data

        const fetchDataStatusSeenUnseen = async () => {
            try {

                let status = await fetchStatusSeenUnSeen();
                // let status;
                let filteredObjects;
                let checkSeen

                if (flatlistName === 'RecentUpdates') {
                    // status = await fetchStatusUnSeen();

                    console.log(status, '----------statusfullscreennnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn1');
                    console.log(friends, '----------sfriendsPhoneNum');

                    //v2 just comment
                    filteredObjects = status.filter(objA =>
                        friends.some(objB => objA.phoneNumber === objB.authId)
                    );

                    console.log(filteredObjects, '---filteredObjects');

                    //v2
                    checkSeen = filteredObjects.map((item) => {
                        const currentUserPhoneNumber = auth().currentUser.phoneNumber;

                        // if (item.statusSeen.length === 0) {
                        //     return item;
                        // } else {
                        const matchingStatusObject = item.statusSeenFriends.find((statusObj) => {
                            return (
                                statusObj.hasOwnProperty(currentUserPhoneNumber) &&
                                statusObj[currentUserPhoneNumber] === false
                            );
                        });

                        return matchingStatusObject ? item : ''
                        // }
                    });

                } else {

                    // status = await fetchStatusSeen();

                    //v2 just comment
                    filteredObjects = status.filter(objA =>
                        friends.some(objB => objA.phoneNumber === objB.authId)
                    );

                    checkSeen = filteredObjects.map((item) => {
                        const currentUserPhoneNumber = auth().currentUser.phoneNumber;

                        // if (item.statusSeen.length === 0) {
                        //     return item;
                        // } else {
                        const matchingStatusObject = item.statusSeenFriends.find((statusObj) => {
                            return (
                                statusObj.hasOwnProperty(currentUserPhoneNumber) &&
                                statusObj[currentUserPhoneNumber] === true
                            );
                        });

                        return matchingStatusObject ? item : ''
                        // }
                    });
                }

                // console.log(filteredObjects, '----------statusfullscreennnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn2');

                // Filter the status array based on phoneNumber
                // const filteredStatus = filteredObjects.filter(item => item.phoneNumber === statusData.phoneNumber);
                const filteredStatus = checkSeen.filter(item => item.phoneNumber === statusData.phoneNumber);

                // Check if there are matching items before setting the state
                if (filteredStatus.length > 0) {
                    // console.log('filteredStatus: -----', filteredStatus);
                    setOneUserAllStatus(filteredStatus);
                } else {
                    console.warn(`No matching status found for phoneNumber: ${statusData.phoneNumber}`);
                }
            } catch (error) {
                console.error('Error fetching signed up users:', error);
            }
        };


        const fetchDataMyStatus = async () => {
            try {

                let status = await fetchMyStatus();

                setOneUserAllStatus(status);

            } catch (error) {
                console.error('Error fetching signed up users:', error);
            }
        };

        if (screenType === 'UpdatesScreen') {
            fetchDataStatusSeenUnseen();
        } else {
            fetchDataMyStatus();
        }

        // fetchData();
    }, []);


    useEffect(() => {

        const duration = 20000; // 30 seconds
        const steps = duration / 100; // Number of steps to complete in 30 seconds
        const increment = 1 / steps; // Increment value for each step


        const interval = setInterval(() => {
            setProgressArray(prevProgressArray => {
                const newProgressArray = [...prevProgressArray];
                // console.log('newProgressArray: -----', newProgressArray);
                const firstNonCompleteIndex = newProgressArray.findIndex(progress => progress < 1);
                // console.log(oneUserAllStatus[tempSelectIndex]?.type, '--------------condition-----------------');
                if (firstNonCompleteIndex !== -1) {
                    newProgressArray[firstNonCompleteIndex] += 0.005; //0.02 is required but here to adjust video using 0.005
                }
                return newProgressArray;
            });
        }, 100);


        return () => clearInterval(interval);
    }, [tempSelectIndex]);

    useEffect(() => {
        // console.log('progressArray: ----', progressArray[tempSelectIndex]);

        // if (progressArray[tempSelectIndex] === 1.0000000000000004) { //1.0000000000000004 is required but here to adjust video using 1.0000000000000007
        //     statusSeenCheck(oneUserAllStatus[tempSelectIndex]?.id)
        //     setTempSelectIndex(tempSelectIndex + 1)
        // }

        if (progressArray[tempSelectIndex] === 1.0000000000000007) {
            statusSeenCheck(oneUserAllStatus[tempSelectIndex]?.id)
            setTempSelectIndex(tempSelectIndex + 1)
        }

        // if (progressArray[tempSelectIndex] === 1.0033333333333294) {
        //     setTempSelectIndex(tempSelectIndex + 1)
        // }
    }, [progressArray]);


    useEffect(() => {
        const isAllComplete = progressArray.every(progress => progress >= 1);

        if (isAllComplete) {
            // clearInterval(interval); // Stop the interval
            navigation.goBack(); // Perform navigation
        }
    }, [progressArray, navigation]);

    const progressBars = progressArray.map((progress, index) => (
        // console.log(progress, '------progress--------', index, '--------------------'),
        <Progress.Bar
            key={index}
            progress={progress}
            width={width}
            height={0.5}
            color='white'
            animated={false} // Disable animation for clarity
        />
    ));

    const filteredProgressArray = progressArray.filter((progress) => progress > 1);

    const statusViewComponent = filteredProgressArray.map((progress, indexPA) => (

        // console.log(progress, '------progress--------', indexPA, '--------------------', oneUserAllStatus[indexPA]?.id),

        <TouchableOpacity key={indexPA} style={{ marginRight: 8 }} onPress={() => { }}>
            {oneUserAllStatus[indexPA]?.type === 'photo' ? (
                <Image style={{ width: windowWidth, height: '95%' }} source={{ uri: oneUserAllStatus[0]?.status }} />
            ) : (
                <Video source={{ uri: oneUserAllStatus[indexPA]?.status }} style={{ flex: 1, paddingTop: 8 }} />
            )}
        </TouchableOpacity>
    ));

    const statusSeenCheck = async (id) => {
        console.log(id, '------id');
        //v1 just uncomment
        // await firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection("status").doc(id).update({
        //     seen: true

        // }).then(() => {
        //     console.log('Status has been Updated');
        // });

        let timestamp = Date.now();

        if (screenType == 'UpdatesScreen') {

            //v2 just comment
            // await firestore().collection("status").doc(id).update({
            //     seen: true

            // }).then(() => {
            //     console.log('Status has been Updated');
            // });

            // await firestore().collection("status").doc(id).update({
            //     statusSeen: firestore.FieldValue.arrayUnion({ [auth().currentUser.phoneNumber]: true })
            // }).then(() => {
            //     console.log('Status has been Updated');
            // });

            // Get the current status document
            const statusDocRef = firestore().collection("status").doc(id);
            const statusDoc = await statusDocRef.get();

            // Retrieve the current statusSeen array
            const statusSeenArray = statusDoc.data().statusSeenFriends;

            console.log('statusSeenArray: ', statusSeenArray);

            // Find the index of the object with the key equal to authNo
            const indexToUpdate = statusSeenArray.findIndex(obj => Object.keys(obj)[0] === auth().currentUser.phoneNumber);

            if (indexToUpdate !== -1) {
                // Update the value at the found index
                // statusSeenArray[indexToUpdate][auth().currentUser.phoneNumber] = true;
                statusSeenArray[indexToUpdate] = {
                    [auth().currentUser.phoneNumber]: true,
                    seenTime: timestamp,
                };
                // Update the status document with the modified array
                await statusDocRef.update({
                    statusSeenFriends: statusSeenArray,
                    // seenTime: timestamp,

                });



                console.log('Status has been Updated');
            } else {
                console.log('Object with key ' + auth().currentUser.phoneNumber + ' not found in statusSeen array');
            }

        } else {

            //v2 just comment
            await firestore().collection("status").doc(id).update({
                currentSeen: true

            }).then(() => {
                console.log('MyStatus has been Updated');
            });
        }

    }

    const handleImagePress = (event) => {
        const touchX = event.nativeEvent.locationX;

        // Calculate the middle point of the image
        const imageMiddle = windowWidth / 2;

        // Determine whether the user tapped on the left or right side of the image
        if (touchX < imageMiddle) {
            // Tapped on the left side
            setProgressArray(prevProgressArray => {
                const newProgressArray = [...prevProgressArray];

                newProgressArray[tempSelectIndex] = 0;
                newProgressArray[tempSelectIndex - 1] = 0;

                return newProgressArray;
            });
            setTempSelectIndex(tempSelectIndex - 1);
        } else {
            // Tapped on the right side

            setProgressArray(prevProgressArray => {
                const newProgressArray = [...prevProgressArray];


                newProgressArray[tempSelectIndex] = 1.0000000000000004;

                return newProgressArray;
            });

            setTempSelectIndex(tempSelectIndex + 1);
        }
    };

    const viewedStatusUsers = async () => {
        let allUsersDataTemp = await fetchAllSignedUpUsers();

        // Initialize a new array to store matched objects
        const matchedUsers = [];

        // Iterate over each object in statusSeen array
        statusData.item?.statusSeen?.forEach(statusObj => {
            // Iterate over each key-value pair in the current statusObj
            for (const [phoneNumber, status] of Object.entries(statusObj)) {
                // Check if status is true and find corresponding user in allUsersData
                if (status === true) {
                    const matchingUser = allUsersDataTemp.find(user => user.phoneNumber === phoneNumber);

                    // If a matching user is found, add it to the new array
                    if (matchingUser) {
                        // matchedUsers.push(matchingUser);
                        matchedUsers.push({ ...matchingUser, seenTime: statusObj.seenTime });
                    }
                }
            }
        });

        // Display the result
        console.log(matchedUsers, '------------------------matchedUsers');

        setAllUsersData(matchedUsers);
    }

    useEffect(() => {
        viewedStatusUsers();
    }, [])

    const onClose = () => {

        setModalVisible(!modalVisible)

    }

    // if (statusData.type == 'photo') {
    return (
        <View style={{ flex: 1, backgroundColor: '#000', paddingTop: 8, paddingBottom: 25 }}>


            <View style={{ flexDirection: 'row', marginHorizontal: 8, justifyContent: 'space-evenly' }}>
                {progressBars}
            </View>


            <StatusHeader counter={counter} navigation={navigation} statusData={statusData} length={statusData.length} />

            <TouchableOpacity style={{ marginRight: 8, backgroundColor: '', height: '87%', marginBottom: 3 }} onPress={(event) => { handleImagePress(event) }}>
                {console.log('oneUserAllStatus: --->', oneUserAllStatus)}
                {
                    // screenType === 'UpdatesScreen' ?
                    oneUserAllStatus[tempSelectIndex]?.type === 'photo' ? (
                        <Image style={{ width: windowWidth, flex: 1 }} source={{ uri: oneUserAllStatus[tempSelectIndex]?.status }} />
                    ) : (
                        <Video style={{ width: windowWidth, flex: 1 }} source={{ uri: oneUserAllStatus[tempSelectIndex]?.status }} />
                    )
                    // :
                    // <Image style={{ width: windowWidth, height: '95%' }} source={{ uri: statusData.status }} />
                }
            </TouchableOpacity>

            {
                screenType === 'MyStatus' &&
                (modalVisible === false) &&
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'center' }} onPress={() => {
                    setModalVisible(!modalVisible);
                }}>

                    <Icon
                        name={'eye'}
                        type={'ionicon'}
                        color='#fff'
                        size={28}

                    />
                    <Text style={{
                        fontSize: 16,
                        fontWeight: '400',
                        color: '#fff',
                        marginLeft: 5
                    }}>{statusView(statusData?.item?.statusSeen)} views</Text>

                </TouchableOpacity>
            }

            {/* <View style={{ flexDirection: 'row' }}>
                {statusView}
            </View> */}

            {/* <Image source={{ uri: statusData.status }} style={{ flex: 1, }} /> */}

            {/* <View style={{}}>
                <FlatList data={oneUserAllStatus} showsVerticalScrollIndicator={false} horizontal renderItem={({ item, index }) => {
                    console.log('statusitemunseen: ', item);
                    return (

                        <TouchableOpacity style={{}} onPress={() => { }}>
                            {currentIndex === index && (
                                <>
                                    {item.type === 'photo' ? (
                                        <Image style={{ width: windowWidth, height: '95%' }} source={{ uri: item.status }} />
                                    ) : (
                                        <Video source={{ uri: item.status }} style={{ flex: 1, paddingTop: 8 }} />
                                    )}
                                </>
                            )}
                        </TouchableOpacity>
                    )
                }} />
            </View> */}



            {/* latest status image code */}
            {/* <View style={{ flexDirection: 'row' }}>

                {oneUserAllStatus && oneUserAllStatus?.map((item, index) => {
                    console.log('statusitemunseen: ', item);
                    return (
                        <TouchableOpacity key={index} style={{ marginRight: 8 }} onPress={() => { }}>
                            {currentIndex === index && (
                                <>
                                    {item.type === 'photo' ? (
                                        <Image style={{ width: windowWidth, height: '95%' }} source={{ uri: item.status }} />
                                    ) : (
                                        <Video source={{ uri: item.status }} style={{ flex: 1, paddingTop: 8 }} />
                                    )}
                                </>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View> */}


            {/* <ImageBackground source={{ uri: statusData.status }} style={{ flex: 1, paddingTop: 8 }} > */}
            {/* not use <View style={{backgroundColor: 'white', height: 2}}/>
                <Progress.Bar progress={counter} width={null} height={1} color='white' animated={true} />
               not use <Animated.View style={[styles.bar, { width: progress }]} />
                <View style={styles.container}>
                    <View style={styles.containerLeft}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon name="arrow-back" size={30} color="#fff" />
                        </TouchableOpacity>
                        <Image style={styles.imageStyle} source={{ uri: statusData.photoUrl }} />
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
                </View> */}
            {/* <StatusHeader counter={counter} navigation={navigation} statusData={statusData} />
                </ImageBackground> */}

            {/* <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    Alert.alert('Modal has been closed.');
                    setModalVisible(!modalVisible);
                }}>
                <TouchableOpacity style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', }} onPress={() => { setModalVisible(!modalVisible); }}>

                    <View style={{ width: '95%', height: '70%', backgroundColor: '#000', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>

                        <View style={{ height: 55, backgroundColor: '#21C063', borderTopLeftRadius: 10, borderTopRightRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 17 }}>
                            <Text style={{
                                fontSize: 18,
                                fontWeight: '600',
                                color: '#fff',
                                marginLeft: 5,
                            }}>Viewed by {statusView(statusData?.item?.statusSeen)}</Text>

                            <View style={{ flexDirection: 'row', alignItems: 'center', width: 85, justifyContent: 'space-between' }}>
                                <Icon
                                    name={'logo-facebook'}
                                    type={'ionicon'}
                                    color='#fff'
                                    size={28}

                                />

                                <TouchableOpacity onPress={() => {

                                }}>

                                    <SLIcon name="options-vertical" size={20} color={'#000'} />

                                </TouchableOpacity>
                            </View>
                        </View>


                        <View style={{}}>
                            <FlatList data={allUsersData} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                                console.log(allUsersData, ' allUsersData------>>>>>****');
                                return (

                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingHorizontal: 17 }} onPress={() => {

                                        // navigation.navigate('StatusFullScreen', { data: item, screenType: 'UpdatesScreen', flatlistName: 'ViewedUpdates' })
                                    }}>


                                        <Image style={{
                                            width: 45,
                                            height: 45,
                                            borderRadius: 70 / 2,
                                            borderWidth: 0.25,
                                            borderColor: '#a3a3a3',
                                        }} source={{ uri: item.photoURL }} />



                                        <View style={{ marginLeft: 10 }}>
                                            <Text style={{
                                                fontSize: 18,
                                                fontWeight: '400',
                                                color: '#fff',
                                            }}>{item.displayName}</Text>

                                            {
                                                item.seenTime &&
                                                < TimeAgo timestamp={item.seenTime} />

                                            }
                                        </View>


                                    </TouchableOpacity>
                                )
                            }} />
                        </View>

                    </View>

                </TouchableOpacity>
            </Modal> */}

            <Modal isVisible={modalVisible} swipeDirection={'down'} onSwipeComplete={onClose} onBackdropPress={onClose} style={{ justifyContent: 'flex-end' }}>
                {/* <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', }} onPress={() => { setModalVisible(!modalVisible); }}> */}

                <View style={{ height: '70%', backgroundColor: '#000', borderTopLeftRadius: 10, borderTopRightRadius: 10, }}>

                    <View style={{ height: 55, backgroundColor: '#21C063', borderTopLeftRadius: 10, borderTopRightRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 17 }}>
                        <Text style={{
                            fontSize: 18,
                            fontWeight: '600',
                            color: '#fff',
                            marginLeft: 5,
                        }}>Viewed by {statusView(statusData?.item?.statusSeen)}</Text>

                        <View style={{ flexDirection: 'row', alignItems: 'center', width: 85, justifyContent: 'space-between' }}>
                            <Icon
                                name={'logo-facebook'}
                                type={'ionicon'}
                                color='#fff'
                                size={28}

                            />

                            <TouchableOpacity onPress={() => {

                            }}>

                                <SLIcon name="options-vertical" size={20} color={'#000'} />

                            </TouchableOpacity>
                        </View>
                    </View>


                    <View style={{}}>
                        <FlatList data={allUsersData} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                            console.log(allUsersData, ' allUsersData------>>>>>****');
                            return (

                                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, paddingHorizontal: 17 }} onPress={() => {

                                    // navigation.navigate('StatusFullScreen', { data: item, screenType: 'UpdatesScreen', flatlistName: 'ViewedUpdates' })
                                }}>


                                    <Image style={{
                                        width: 45,
                                        height: 45,
                                        borderRadius: 70 / 2,
                                        borderWidth: 0.25,
                                        borderColor: '#a3a3a3',
                                    }} source={{ uri: item.photoURL }} />



                                    <View style={{ marginLeft: 10 }}>
                                        <Text style={{
                                            fontSize: 18,
                                            fontWeight: '400',
                                            color: '#fff',
                                        }}>{item.displayName}</Text>

                                        {
                                            item.seenTime &&
                                            <TimeAgo timestamp={item.seenTime} />

                                        }
                                    </View>


                                </TouchableOpacity>
                            )
                        }} />
                    </View>

                </View>

                {/* </View> */}
            </Modal>

        </View>




    )
    // } else {
    //     return (

    //         // <Video source={{ uri: statusData?.status }} style={{ flex: 1, paddingTop: 8 }}>
    //         //     <StatusHeader counter={counter} navigation={navigation} statusData={statusData} />
    //         // </Video>

    //         <View style={{ flex: 1, backgroundColor: '#000', paddingTop: 8, paddingBottom: 25 }}>
    //             <StatusHeader counter={counter} navigation={navigation} statusData={statusData} />

    //             <Video source={{ uri: statusData?.status }} style={{ flex: 1, paddingTop: 8 }} />

    //         </View>

    //     )
    // }


}

// const styles = StyleSheet.create({
//     container: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         height: 75,
//         paddingHorizontal: '2%',
//         // backgroundColor: Colors.primary,
//     },
//     containerLeft: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         gap: 10,
//     },
//     containerRight: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         gap: 15,
//     },
//     nameText: {
//         color: '#fff',
//         fontSize: 18,
//         fontWeight: '500',
//     },
//     imageStyle: {
//         width: 40,
//         height: 40,
//         borderRadius: 20,
//     },
//     callComponent: {
//         position: 'absolute',
//         bottom: 0,
//         left: 0,
//         right: 0,
//         backgroundColor: 'white',
//         padding: 16,
//         borderTopWidth: 1,
//         borderColor: '#ccc',
//     },
//     calleeName: {
//         fontSize: 18,
//         fontWeight: '500',
//         marginBottom: 8,
//     },
//     callButtons: {
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//     },
//     acceptButton: {
//         backgroundColor: 'green',
//         paddingVertical: 10,
//         paddingHorizontal: 20,
//         borderRadius: 8,
//     },
//     rejectButton: {
//         backgroundColor: 'red',
//         paddingVertical: 10,
//         paddingHorizontal: 20,
//         borderRadius: 8,
//     },
//     buttonText: {
//         color: 'white',
//         fontWeight: 'bold',
//     },
// });


export default StatusFullScreen;