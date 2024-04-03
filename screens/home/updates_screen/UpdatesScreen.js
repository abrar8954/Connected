import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList, } from 'react-native'
import React, { useState, useContext, useEffect } from 'react'
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icons from 'react-native-vector-icons/SimpleLineIcons';
import Dropdown from '../../../components/Dropdown';
import { icons, } from '../../../assets';
import MyContext from '../../MyContext';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import Video from 'react-native-video';
import { TimeAgo } from '../../../components/reusable_components/TimeAgo';
import Spinner from 'react-native-loading-spinner-overlay';

const UpdatesScreen = () => {
    const [dropDownVisible, setDropDownVisible] = useState(false);
    const [statusLocally, setStatusLocally] = useState('');
    const [currentUserStatus, setCurrentUserStatus] = useState(false);
    const { statusUnSeen, setStatusUnSeen, gallery, galleryData, friends, visible, statusSeen, setStatusSeen } = useContext(MyContext);
    const cRef = firestore().collection("status");

    useEffect(() => {

        const cRef = firestore().collection("status").where('phoneNumber', '==', auth().currentUser.phoneNumber).orderBy('timestamp', 'desc');

        const subscribe = cRef.onSnapshot(snapshot => {
            const data = [];

            snapshot?.forEach(async doc => {

                data.push({ id: doc.id, ...doc.data() });

            });

            // Extracting the "seen" values using map
            const seenValues = data.map(obj => obj.currentSeen);

            // Checking if all "seen" values are true using every
            const allSeenFalse = seenValues.every(seen => seen);

            // Update currentUserStatus based on the result
            setCurrentUserStatus(allSeenFalse);

            setStatusLocally(data);
        });

        const subscribeDelete = cRef.onSnapshot(snapshot => {
            snapshot?.docChanges()?.forEach(change => {
                if (change.type === 'removed') {
                    // handle removal if needed
                }
            });
        });

        return () => {
            subscribe();
            subscribeDelete();
        };
    }, []);

    useEffect(() => {
        console.log('statusLocally', statusLocally);
    }, [statusLocally])


    useFocusEffect(
        React.useCallback(() => {

            return () => {
                // Your cleanup logic when the screen is unfocused
            };
        }, [])
    );


    const navigation = useNavigation();


    const toggleDropdown = () => {
        setDropDownVisible(!dropDownVisible);
    };

    const options = [
        {
            title: 'Muted Updates',
            handler: () => {
                // navigation.navigate('Settings');
            },
        },
        {
            title: 'Status privacy',
            handler: () => {
            },
        },
    ];


    useEffect(() => {

        const subscribe = cRef.onSnapshot(snapshot => {
            const data = [];
            snapshot.forEach(async doc => {

                data.push({ id: doc.id, ...doc.data() });

            });

            //here matching about user whose upload status, that is your friend or not
            const matchingFriends = data.filter(objA =>
                friends.some(objB => objA.phoneNumber === objB.authId)
            );

            const checkSeen = matchingFriends.map((item) => {
                const currentUserPhoneNumber = auth().currentUser.phoneNumber;

                const matchingStatusObject = item.statusSeenFriends.find((statusObj) => {
                    return (
                        statusObj.hasOwnProperty(currentUserPhoneNumber) &&
                        statusObj[currentUserPhoneNumber] === true
                    );
                });

                return matchingStatusObject ? item : ''

            });

            const authIdCountMap = checkSeen?.reduce((acc, item) => {
                acc[item?.phoneNumber] = (acc[item?.phoneNumber] || 0) + 1;
                return acc;
            }, {});


            const uniqueItems = checkSeen?.filter((item, index, self) => {
                const isFirstOccurrence = index === self?.findIndex((t) => t?.phoneNumber === item?.phoneNumber);
                if (isFirstOccurrence) {
                    item.length = authIdCountMap[item?.phoneNumber];
                }
                return isFirstOccurrence;
            });


            if (!uniqueItems[0] == "") {
                setStatusSeen(uniqueItems);
                const unseenItems = statusUnSeen.filter((i) => {
                    if (uniqueItems.find(j => i.id == j.id)) {
                        return false
                    } else {
                        return true
                    }
                })

                setStatusUnSeen(unseenItems)

            }
        });

        const subscribeDelete = cRef.onSnapshot(snapshot => {
            snapshot.docChanges().forEach(change => {
                if (change.type === 'removed') {
                    // handle removal if neededp
                }
            });
        });

        return () => {
            subscribe();
            subscribeDelete();
        };
    }, [friends]);



    return (
        <View style={{ flex: 1, paddingHorizontal: 19 }}>
            <View style={styles.header}>
                <Text style={styles.headingTextStyle}>Status</Text>
                <View style={{}}>
                    <TouchableOpacity style={{ marginRight: '2%' }} onPress={toggleDropdown}>
                        <Icons name="options-vertical" size={20} color={'#7A7E81'} />
                    </TouchableOpacity>
                    <Dropdown
                        options={options}
                        setDropDownVisible={setDropDownVisible}
                        dropDownVisible={dropDownVisible}
                    />
                </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', }}>

                <TouchableOpacity onPress={() => {
                    if (statusLocally?.length > 0 || galleryData.length > 0) {
                        navigation.navigate('MyStatus', { statusLocally: statusLocally, })
                    } else {
                        gallery()
                    }

                }}>
                    {console.log(statusLocally[0]?.type, 'statusLocally')}
                    {

                        statusLocally && statusLocally?.length > 0 ?

                            <View style={{ width: 75, height: 75, borderWidth: 3, borderColor: currentUserStatus ? '#B1B6BA' : '#3FCD72', borderRadius: 75 / 2, justifyContent: 'center', alignItems: 'center' }}>

                                {
                                    statusLocally[0]?.type == 'photo' ?

                                        <Image style={styles.image} source={{ uri: statusLocally[0]?.status }} />

                                        :

                                        // <Video source={{ uri: statusLocally[0]?.status }}   // Can be a URL or a local file.
                                        //     ref={(ref) => {
                                        //         this.player = ref
                                        //     }}                                      // Store reference
                                        //     onBuffer={this.onBuffer}                // Callback when remote video is buffering
                                        //     onError={this.videoError}               // Callback when video cannot be loaded
                                        //     style={styles.backgroundVideo} />

                                        <View style={{ width: 73, height: 73, backgroundColor: 'green', borderRadius: 73 / 2, justifyContent: 'center', alignItems: 'center' }}>
                                            <Text style={{ fontSize: 16, fontWeight: '600' }}>Video</Text>
                                        </View>
                                }

                            </View>

                            :
                            <View style={{ width: 70, height: 70, }}>

                                <Image style={styles.image} source={{ uri: auth()?.currentUser?.photoURL }} />


                                <Image source={icons.add} style={{ width: 28, height: 28, position: 'absolute', bottom: 0, right: 4.5, borderRadius: 28 / 2 }} />


                            </View>

                    }

                </TouchableOpacity>

                <View style={{ marginLeft: 10 }}>
                    <Text style={{
                        fontSize: 18,
                        fontWeight: '400',
                        color: '#000',
                        marginLeft: '2%',
                    }}>My status</Text>
                    {
                        statusLocally?.length > 0 ?

                            <TimeAgo timestamp={statusLocally[0].timestamp} />

                            :
                            <Text style={{
                                fontSize: 18,
                                fontWeight: '400',
                                color: '#7A7E81',
                                marginLeft: '2%',
                            }}>Tap to add status update</Text>
                    }

                </View>


            </View>

            {
                statusUnSeen.length > 0 ?
                    <>
                        <Text style={{
                            fontSize: 14,
                            fontWeight: '300',
                            color: '#7A7E81',
                            marginTop: 18,
                            marginBottom: 16
                        }}>Recent updates</Text>


                        <View style={{}}>
                            <FlatList data={statusUnSeen} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                                return (

                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', }} onPress={() => {
                                        navigation.navigate('StatusFullScreen', { data: item, screenType: 'UpdatesScreen', statusUnSeen: statusUnSeen, flatlistName: 'RecentUpdates' })
                                    }}>

                                        <View style={{ width: 75, height: 75, borderWidth: 3, borderColor: '#3FCD72', borderRadius: 75 / 2, justifyContent: 'center', alignItems: 'center' }}>

                                            {
                                                item.type == 'photo' ?
                                                    <Image style={styles.image} source={{ uri: item.status }} />
                                                    :
                                                    // <Video source={{ uri: item.status }} style={{ flex: 1, paddingTop: 8 }}></Video>
                                                    <View style={{ width: 73, height: 73, backgroundColor: 'green', borderRadius: 73 / 2, justifyContent: 'center', alignItems: 'center' }}>
                                                        <Text style={{ fontSize: 16, fontWeight: '600' }}>Video</Text>
                                                    </View>
                                            }

                                        </View>

                                        <View style={{ marginLeft: 10 }}>
                                            <Text style={{
                                                fontSize: 18,
                                                fontWeight: '400',
                                                color: '#000',
                                            }}>{item.name}</Text>
                                            <TimeAgo timestamp={item.timestamp} />
                                        </View>


                                    </TouchableOpacity>
                                )
                            }} />
                        </View>
                    </>
                    :
                    <></>
            }


            {
                statusSeen.length > 0 ?
                    <>
                        <Text style={{
                            fontSize: 14,
                            fontWeight: '300',
                            color: '#7A7E81',
                            marginTop: 18,
                            marginBottom: 16
                        }}>Viewed updates</Text>

                        <View style={{}}>
                            <FlatList data={statusSeen} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {

                                return (

                                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }} onPress={() => {

                                        navigation.navigate('StatusFullScreen', { data: item, screenType: 'UpdatesScreen', flatlistName: 'ViewedUpdates' })
                                    }}>


                                        <View style={{ width: 75, height: 75, borderWidth: 3, borderColor: '#B1B6BA', borderRadius: 75 / 2, justifyContent: 'center', alignItems: 'center' }}>

                                            {
                                                item.type == 'photo' ?
                                                    <Image style={styles.image} source={{ uri: item.status }} />
                                                    :
                                                    // <Video source={{ uri: item.status }} style={{ flex: 1, paddingTop: 8 }}></Video>
                                                    <View style={{ width: 73, height: 73, backgroundColor: 'green', borderRadius: 73 / 2, justifyContent: 'center', alignItems: 'center' }}>
                                                        <Text style={{ fontSize: 16, fontWeight: '600' }}>Video</Text>
                                                    </View>
                                            }



                                        </View>


                                        <View style={{ marginLeft: 10 }}>
                                            <Text style={{
                                                fontSize: 18,
                                                fontWeight: '400',
                                                color: '#000',
                                            }}>{item.name}</Text>

                                            <TimeAgo timestamp={item.timestamp} />
                                        </View>


                                    </TouchableOpacity>
                                )
                            }} />
                        </View>

                    </>
                    :
                    <></>
            }

            <Spinner
                visible={visible}
                textContent={'Loading...'}
                textStyle={{ color: '#128c7e' }}
            />

        </View >
    )
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 27,
    },
    headingTextStyle: {
        fontSize: 22,
        fontWeight: '400',
        color: '#000',
    },
    image: {
        width: 65,
        height: 65,
        borderRadius: 70 / 2,
        borderWidth: 0.25,
        borderColor: '#a3a3a3',
    },
    container: {
        overflow: 'hidden',
    },
    dashedBorder: {
        position: 'absolute',
        flexDirection: 'row',
    },
    dash: {
        borderStyle: 'solid',
    },
});

export default UpdatesScreen;
