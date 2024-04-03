import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import React, { useState, useEffect, useContext } from 'react';
import IconIi from 'react-native-vector-icons/Ionicons';
import SLIcon from 'react-native-vector-icons/SimpleLineIcons';
import { Colors } from 'react-native/Libraries/NewAppScreen';
import Icons from 'react-native-vector-icons/SimpleLineIcons';
import Dropdown from '../../../components/Dropdown';
import { Icon } from '@rneui/themed';
import AsyncStorage from '@react-native-async-storage/async-storage';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import MyContext from '../../MyContext';
import { TimeAgo } from '../../../components/reusable_components/TimeAgo';
import { statusView } from '../../../utils/helper';

const MyStatus = ({ navigation, route }) => {
    const [dropDownVisible, setDropDownVisible] = useState(false);
    const [statusLocally, setStatusLocally] = useState('');
    const statusData = route.params.statusLocally;
    // const statusTime = route.params.statusTime;
    // console.log('statusData: ----', statusData);
    const { gallery, galleryData, setGalleryData, } = useContext(MyContext);


    const toggleDropdown = () => {
        setDropDownVisible(!dropDownVisible);
    };

    const options = [
        {
            title: 'Forward',
            handler: () => {
                // navigation.navigate('Settings');

            },
        },
        {
            title: 'Share...',
            handler: () => {
                // dispatch(clearUser());
                // auth().signOut();
            },
        },
        {
            title: 'Delete',
            handler: (itemHandler) => {
                // console.log('itemHandler: ----->', itemHandler);
                // dispatch(clearUser());
                // auth().signOut();
                removeSingleStatusData(itemHandler);
                navigation.goBack();
                // removeDataLocally();
            },
        },
    ];

    // const removeDataLocally = async () => {
    //     try {
    //         await AsyncStorage.removeItem('statusCurrentUser')
    //     } catch (e) {
    //         // remove error
    //     }

    //     console.log('remove data locally done.')
    // }

    const removeSingleStatusData = async (id) => {
        try {
            //v1
            // firestore().collection("myStatus").doc(auth()?.currentUser?.phoneNumber).collection("myStatus").doc(id).delete();
            firestore().collection("status").doc(id).delete();
        } catch (e) {
            // remove error
        }

        console.log('removeSingleUserData done.')
    }


    useEffect(() => {
        //v1 just uncomment
        // const cRef = firestore().collection("myStatus").doc(auth()?.currentUser?.phoneNumber).collection("myStatus");

        const cRef = firestore().collection("status").where('phoneNumber', '==', auth().currentUser.phoneNumber).orderBy('timestamp', 'desc');

        //v1
        //cRef.orderBy('timestamp', 'desc').onSnapshot(snapshot => {
        const subscribe = cRef.onSnapshot(snapshot => {
            const data = [];
            snapshot.forEach(doc => {
                // console.log('doc.data(): ----------->', doc.data());
                data.push({ id: doc.id, ...doc.data() });
            });

            // console.log(data, '------------------------------myStatusDataMyStatus----->');
            setStatusLocally(data);
        });

        const subscribeDelete = cRef.onSnapshot(snapshot => {
            snapshot.docChanges().forEach(change => {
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


    const removeStatusDataBasedOnTime = async (id) => {
        try {
            firestore().collection("myStatus").doc(auth()?.currentUser?.phoneNumber).collection("myStatus").doc(id).delete();
        } catch (e) {
            // remove error
        }

        console.log('removeSingleUserData done.')
    }

    // const statusView = (statusSeen) => {
    //     // Ensure that statusSeen is an array
    //     if (Array.isArray(statusSeen)) {
    //         // Use reduce to count the number of true values
    //         const trueCount = statusSeen.reduce((count, statusObj) => {
    //             // Check if the statusObj has a true value
    //             const hasTrueValue = Object.values(statusObj)[0] === true;

    //             // Increment count if true value is found
    //             return count + (hasTrueValue ? 1 : 0);
    //         }, 0);

    //         return trueCount;
    //     }
    // };

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.container}>
                <View style={styles.containerLeft}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <IconIi name="arrow-back" size={30} color="#fff" />
                    </TouchableOpacity>


                    <Text style={styles.nameText}>My status</Text>


                </View>

            </View>
            {/* <TouchableOpacity style={styles.header} onPress={() => {
                navigation.navigate('StatusFullScreen', {
                    data: {
                        status: statusData.currentUserStatus,
                        length: 1,
                        photoURL: auth().currentUser.photoURL,
                        name: auth().currentUser.displayName,
                        type: statusData.type,
                        phoneNumber: auth().currentUser.phoneNumber

                    },
                    screenType: 'MyStatus'
                })
            }}>
                <View style={{ flexDirection: 'row', paddingRight: 12 }}>
                    <Image style={styles.image} source={{ uri: statusData.currentUserStatus }} />
                    <View style={{ paddingLeft: 12 }}>
                        <Text style={styles.headingTextStyle}>0 views</Text>
                        <Text style={[styles.headingTextStyle, { color: '#B1B6BA', fontSize: 18 }]}>{statusTime}</Text>
                    </View>
                </View>


                <View style={{}}>
                    <TouchableOpacity style={{ marginRight: '2%' }} onPress={toggleDropdown}>
                        <Icons name="options-vertical" size={20} color={'#02B58B'} />
                    </TouchableOpacity>
                    <Dropdown
                        options={options}
                        setDropDownVisible={setDropDownVisible}
                        dropDownVisible={dropDownVisible}
                    />
                </View>
            </TouchableOpacity> */}

            <ScrollView style={{ flex: 1, }}>
                <FlatList data={statusLocally} scrollEnabled={false} showsVerticalScrollIndicator={false} renderItem={({ item, index }) => {
                    console.log('statusLocally:----> ', item);
                    return (

                        <TouchableOpacity style={styles.header} onPress={() => {

                            navigation.navigate('StatusFullScreen', {
                                data: {
                                    item,
                                    length: statusLocally.length
                                },
                                screenType: 'MyStatus'
                            })
                        }}>
                            <View style={{ flexDirection: 'row', paddingRight: 12 }}>
                                {
                                    item.type == 'photo' ?
                                        <Image style={styles.image} source={{ uri: item.status }} />
                                        :
                                        <View style={{ width: 73, height: 73, backgroundColor: 'green', borderRadius: 73 / 2, justifyContent: 'center', alignItems: 'center' }}>
                                            <Text style={{ fontSize: 16, fontWeight: '600' }}>Video</Text>
                                        </View>
                                }
                                <View style={{ paddingLeft: 12 }}>
                                    <Text style={styles.headingTextStyle}>{statusView(item.statusSeen)} views</Text>

                                    <TimeAgo timestamp={item.timestamp} />
                                </View>
                            </View>


                            <View style={{}}>
                                <TouchableOpacity style={{ marginRight: '2%' }} onPress={toggleDropdown}>
                                    <Icons name="options-vertical" size={20} color={'#02B58B'} />
                                </TouchableOpacity>
                                <Dropdown
                                    options={options.map((option) => ({
                                        ...option,
                                        handler: () => option.handler(item.id),
                                    }))}
                                    setDropDownVisible={setDropDownVisible}
                                    dropDownVisible={dropDownVisible}
                                />
                            </View>
                        </TouchableOpacity>

                    )
                }} />


                <View style={{ flexDirection: 'row', borderTopWidth: 1.5, borderColor: '#EAEAEA', paddingTop: 18, paddingHorizontal: 22, alignItems: 'center', marginBottom: 32 }}>
                    <Icon
                        name={'lock'}
                        type={'entypo'}
                        color='#81898B'
                        size={24}

                    />
                    <Text style={[styles.headingTextStyle, { color: '#81898B', fontSize: 14, marginLeft: 12, maxWidth: 290, }]}> Your status updates are <Text style={[styles.headingTextStyle, { color: '#02B58B', fontSize: 14 }]}>end-to-end encrypted</Text>. They wll disappear after 24 hours.</Text>
                </View>

            </ScrollView>


            <TouchableOpacity style={{ backgroundColor: '#008069', justifyContent: 'center', alignItems: 'center', padding: 13, borderRadius: 12, position: 'absolute', bottom: 15, right: 15 }} onPress={() => {
                gallery()
            }}>
                <Icon
                    name={'camera'}
                    type={'entypo'}
                    color='#fff'
                    size={24}

                />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 75,
        paddingHorizontal: '2%',
        backgroundColor: '#008069',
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 27,
        marginHorizontal: 18
        //   backgroundColor: Colors.primary,
    },
    headingTextStyle: {
        fontSize: 22,
        // textAlign: 'center',
        fontWeight: '400',
        color: '#000',
        // marginLeft: '2%',
    },
    image: {
        width: 65,
        height: 65,
        borderRadius: 70 / 2,
        borderWidth: 0.25,
        borderColor: '#a3a3a3',
    },
});

export default MyStatus;