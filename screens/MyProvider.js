import React, { useState, useRef, useEffect } from 'react';
import MyContext from './MyContext';
import {
  mediaDevices,
  RTCPeerConnection,
  RTCView,
  RTCIceCandidate,
  RTCSessionDescription,
  MediaStream,
} from 'react-native-webrtc';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import database from '@react-native-firebase/database';
import notifee, { AndroidImportance } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { fetchFriends } from '../utils/helper';
import SplashScreen from 'react-native-splash-screen'
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from 'react-native';
import moment from 'moment';
import Spinner from 'react-native-loading-spinner-overlay';

const configuration = {
  "iceServers": [
    {
      "url": 'stun:stun.l.google.com:19302'
    }
  ]
};


const MyProvider = ({ children }) => {
  const [type, setType] = useState('CHATSC');
  const callType = useRef(null);
  const pc = useRef(null);
  const connecting = useRef(false);
  const [getCaller, setGetCaller] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [stream, setStream] = useState(null);
  const [callerDetails, setCallerDetails] = useState({
    callerId: 'callerId',
    callerImage: '',
    callerName: '',
  });
  const [friends, setFriends] = useState([]);
  const [statusUnSeen, setStatusUnSeen] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [galleryData, setGalleryData] = useState('');
  const [statusLocally, setStatusLocally] = useState({ 'currentUserStatus': '', 'type': '' });
  const [statusTime, setStatusTime] = useState('just now');
  const [visible, setVisible] = useState(false);
  const [statusSeen, setStatusSeen] = useState([]);
  const [statusSeenFriends, setStatusSeenFriends] = useState([]);
  const cRef = firestore().collection("status");


  useEffect(() => {
    let isFront = false;

    mediaDevices.enumerateDevices().then(sourceInfos => {


      let videoSourceId;
      for (let i = 0; i < sourceInfos.length; i++) {
        const sourceInfo = sourceInfos[i];
        if (
          sourceInfo.kind == 'videoinput' &&
          sourceInfo.facing == (isFront ? 'user' : 'environment')
        ) {
          videoSourceId = sourceInfo.deviceId;
        }
      }


      mediaDevices
        .getUserMedia(

          {
            audio: true,
            video: {
              mandatory: {
                minWidth: 500, // Provide your own width, height and frame rate here
                minHeight: 300,
                minFrameRate: 30,
              },
              facingMode: isFront ? 'user' : 'environment',
              optional: videoSourceId ? [{ sourceId: videoSourceId }] : [],
            },
          }

        )
        .then(stream => {
          setStream(stream);
          // console.log(stream, '------------------123--------------');
        })
        .catch(error => {
          // Log error
        });

    });

  }, [])

  const setupWebrtc = async () => {
    pc.current = new RTCPeerConnection(configuration);

    // const stream = await Utils.getStream();
    // console.log(stream, '--------------------------------Stream');
    // console.log(auth().currentUser.phoneNumber, '--------------------------------auth().currentUser.phoneNumber');
    if (stream) {
      setLocalStream(stream)
      // pc.current.addStream(stream);
      for (const track of stream.getTracks()) {
        pc.current.addTrack(track, stream);
      }
    }

    // pc.current.onaddstream = (event: EventOnAddStream) => {
    //   setRemoteStream(event.stream)
    // }

    pc.current.ontrack = function (event) {
      // console.log(event.streams[0], '---event.stream inside---');
      setRemoteStream(event.streams[0]);
    };

  }

  // useEffect(() => {
  //   if (pc.current) {
  //     pc.current.ontrack = function (event) {
  //       console.log(event.streams[0], '---event.stream inside---');
  //       setRemoteStream(event.streams[0]);
  //     };
  //   }

  // }, [pc.current, stream])

  const collectIceCandidates = async (cRef, cRefParticipant, localName, remoteName) => {
    // console.log('localName: ', localName);
    // console.log('remoteName: ', remoteName);
    const docIdlocal = localName + remoteName;
    const docIdremote = remoteName + localName;
    const candidateCollection = cRef.collection(docIdlocal);
    // const candidateCollectionReciever = cRefReciever.collection(participant.id + localName);
    if (pc.current) {
      // console.log('cuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu');
      pc.current.onicecandidate = (event) => {
        if (event.candidate) {
          candidateCollection.add(event.candidate);
          // candidateCollectionReciever.add(event.candidate)
        }
      };
    }

    // if (!getCaller == auth().currentUser.phoneNumber) {

    cRefParticipant.collection(docIdremote).onSnapshot(snapshot => {
      snapshot.docChanges().forEach((change) => {
        if (change.type == 'added') {
          const candidate = new RTCIceCandidate(change.doc.data());
          pc.current?.addIceCandidate(candidate)

        }
      })
    })

    // }

  };

  // const collectIceCandidates = async (cRef, localName, remoteName) => {
  //   console.log('localName: ', localName);
  //   console.log('remoteName: ', remoteName);
  //   const docId = localName + remoteName;
  //   // const docIdremote = remoteName + localName;
  //   const candidateCollection = cRef.collection(docIdlocal);
  //   // const candidateCollectionReciever = cRefReciever.collection(participant.id + localName);
  //   if (pc.current) {
  //     // console.log('cuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu');
  //     pc.current.onicecandidate = (event) => {
  //       if (event.candidate) {
  //         candidateCollection.add(event.candidate);
  //         // candidateCollectionReciever.add(event.candidate)
  //       }
  //     };
  //   }

  //   // if (!getCaller == auth().currentUser.phoneNumber) {

  //   cRef.collection(docId).onSnapshot(snapshot => {
  //     snapshot.docChanges().forEach((change) => {
  //       if (change.type == 'added') {
  //         const candidate = new RTCIceCandidate(change.doc.data());
  //         pc.current?.addIceCandidate(candidate)

  //       }
  //     })
  //   })

  //   // }

  // };


  const leave = async () => {

    // console.log('leave------------------');

    // if (getCaller == auth().currentUser.phoneNumber) {
    //   const cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber + participant.id);
    //   cRef.update({ activeCall: false });
    // } else {
    //   const cRef = firestore().collection("videoCalls").doc(participant.id + auth().currentUser.phoneNumber);
    //   cRef.update({ activeCall: false });
    // }

    // console.log(callerDetails.callerId, '------------callerDetails.callerId------------------');
    const cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    cRef.update({ activeCall: false });

    const cRefCaller = firestore().collection("videoCalls").doc(callerDetails.callerId);
    cRefCaller.update({ activeCall: false });

    cRef.collection(auth().currentUser.phoneNumber + callerDetails.callerId).get().then((querySnapshot) => {
      Promise.all(querySnapshot.docs.map((d) => d.ref.delete()));
    });

    cRef.collection(callerDetails.callerId + auth().currentUser.phoneNumber).get().then((querySnapshot) => {
      Promise.all(querySnapshot.docs.map((d) => d.ref.delete()));
    });


    // setGettingCall(false);
    connecting.current = false;
    streamCleanUp();
    firestoreCleanUp();

    if (pc.current) {
      pc.current.close()
    }
    setType("CHATSC");
  }

  const streamCleanUp = async () => {
    // console.log('streamCleanUp------------------');
    if (localStream) {
      localStream.getTracks().forEach(t => t.stop())
      localStream.release();
    }

    setLocalStream(null);
    setRemoteStream(null);

  }

  const firestoreCleanUp = async () => {
    // let cRef;

    // if (getCaller == auth().currentUser.phoneNumber) {
    //   cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber + participant.id);
    // } else {
    //   cRef = firestore().collection("videoCalls").doc(participant.id + auth().currentUser.phoneNumber);
    // }

    const cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    const cRefCaller = firestore().collection("videoCalls").doc(callerDetails.callerId);


    if (cRef && cRefCaller) {

      const calleeCandidate = await cRef.collection(participant.id).get();
      calleeCandidate.forEach(async (candidate) => {
        await candidate.ref.delete();
      })

      const callerCandidate = await cRef.collection(auth().currentUser.phoneNumber).get();
      callerCandidate.forEach(async (candidate) => {
        await candidate.ref.delete();
      })

      cRef.delete();

      const calleeCandidateCaller = await cRef.collection(participant.id).get();
      calleeCandidateCaller.forEach(async (candidate) => {
        await candidate.ref.delete();
      })

      const callerCandidateCaller = await cRef.collection(auth().currentUser.phoneNumber).get();
      callerCandidateCaller.forEach(async (candidate) => {
        await candidate.ref.delete();
      })

      cRef.delete();
    }
  }
  //----------------------------------in use
  async function onMessageReceived(message) {
    // console.log('message: ', message);
    const { title, body, largeIcon, type } = message.data;
    // console.log('title: ', title, '    body: ', body, '   largeIcon: ', largeIcon);


    // Create a channel (required for Android)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });

    if (type == 'chat') {

      await notifee.displayNotification({
        title: title,
        body: body,
        android: {
          // channelId: 'default',
          channelId,
          importance: AndroidImportance.HIGH,
          largeIcon: largeIcon,
          circularLargeIcon: true,
          timestamp: Date.now(),
          showTimestamp: true,
          actions: [
            {
              title: 'Mark as Read',
              pressAction: {
                id: 'read',
              },
            },
          ],
        },
      });

    }


  }

  useEffect(() => {
    // console.log('Woking...');
    messaging().onMessage(onMessageReceived);
    messaging().setBackgroundMessageHandler(onMessageReceived);
  }, [])

  //----------------------------------in use

  // useEffect(() => {
  //   console.log('hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh');

  //   messaging().onNotificationOpenedApp(remoteMessage => {
  //     console.log(
  //       'Notification caused app to open from background state:',
  //       remoteMessage.notification,
  //     );
  //     navigation.navigate('ChatScreen');
  //   });

  //   // Check whether an initial notification is available
  //   messaging()
  //     .getInitialNotification()
  //     .then(remoteMessage => {
  //       if (remoteMessage) {
  //         console.log(
  //           'Notification caused app to open from quit state:',
  //           remoteMessage.notification,
  //         );
  //         navigation.navigate('ChatScreen');
  //       }
  //     });

  // }, []);


  useEffect(() => {
    // Use an asynchronous function to fetch and set the data
    const fetchData = async () => {
      try {
        const friends = await fetchFriends()
        setFriends(friends)
        // SplashScreen.hide();
      } catch (error) {
        console.error('Error fetching signed up users:', error);
        // SplashScreen.hide();
      }
    };

    fetchData();
  }, []);

  //   useEffect(() => {
  //     const cRef = firestore().collection("status").doc(auth()?.currentUser?.phoneNumber).collection('status').where('seen', '==', false);

  //     const subscribe = cRef.onSnapshot(snapshot => {
  //         const data = [];
  //         snapshot.forEach(doc => {
  //             data.push({ id: doc.id, ...doc.data() });
  //         });
  //         console.log(data, '------------------------------StatusUnSeen');
  //         setStatusUnSeen(data);
  //     });

  //     const subscribeDelete = cRef.onSnapshot(snapshot => {
  //         snapshot.docChanges().forEach(change => {
  //             if (change.type === 'removed') {
  //                 // handle removal if needed
  //             }
  //         });
  //     });

  //     return () => {
  //         subscribe();
  //         subscribeDelete();
  //     };
  // }, []);



  useEffect(() => {

    if (friends.length > 0) {


      const subscribe = cRef.onSnapshot(snapshot => {
        const data = [];
        snapshot.forEach(doc => {
          data.push({ id: doc.id, ...doc.data() });
        });

        //here matching about user whose upload status, that is your friend or not
        const matchingFriends = data.map(objA => {

          const hasMatchingFriend = friends.some(objB => {

            return objA.phoneNumber === objB.authId;
          });

          return hasMatchingFriend ? objA : null;
        }).filter(Boolean);


        //here checking statusSeen phoneNumber === currentUserPhoneNumber and its value equal to false
        const checkSeen = matchingFriends.map((item) => {
          const currentUserPhoneNumber = auth().currentUser.phoneNumber;


          const matchingStatusObject = item.statusSeenFriends.find((statusObj) => {
            return (
              statusObj.hasOwnProperty(currentUserPhoneNumber) &&
              statusObj[currentUserPhoneNumber] === false
            );
          });
          console.log('matchingStatusObject: ', matchingStatusObject);
          return matchingStatusObject ? item : ''

        });


        const authIdCountMap = checkSeen.reduce((acc, item) => {
          acc[item.phoneNumber] = (acc[item.phoneNumber] || 0) + 1;
          return acc;
        }, {});


        const uniqueItems = checkSeen.filter((item, index, self) => {
          const isFirstOccurrence = index === self.findIndex((t) => t.phoneNumber === item.phoneNumber);
          if (isFirstOccurrence) {
            item.length = authIdCountMap[item.phoneNumber];
          }
          return isFirstOccurrence;
        });

        if (!uniqueItems[0] == "") {

          setStatusUnSeen(uniqueItems);
          const unseenItems = statusSeen.filter((i) => {
            if (uniqueItems.find(j => i.id == j.id)) {
              return false
            } else {
              return true
            }
          })

          setStatusSeen(unseenItems)

        }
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
    }
  }, [friends]);

  //v1 just uncomment
  // const uploadImage = async (uri, type) => {
  //   let timestamp = Date.now();
  //   // const uploadUri = Platform.select({
  //   //     android: uri,
  //   //     ios: uri.replace('file://', ''),
  //   // });
  //   console.log('uploadImage');

  //   const pushId = database().ref('/shopData').push().key;

  //   const reference = storage().ref(`/status/${auth().currentUser.phoneNumber}/${pushId}`).putFile(uri).then(async () => {
  //     console.log('Uploaded..');

  //     await storage().ref(`/status/${auth().currentUser.phoneNumber}/${pushId}`).getDownloadURL().then((url) => {


  //       // storeDataLocally(url, type).then(() => {
  //       //   getDataLocally();
  //       // });

  //       storeMystatusToFirebase(url, type, timestamp);

  //       // console.log(friends, '--------friendsstatus');

  //       friends.forEach(friend => {
  //         const cRef = firestore().collection("status").doc(friend.authId).collection("status").add({
  //           status: url,
  //           name: auth().currentUser.displayName,
  //           phoneNumber: auth().currentUser.phoneNumber,
  //           photoURL: auth().currentUser.photoURL,
  //           seen: false,
  //           type: type,
  //           timestamp: timestamp,

  //         }).then(() => {
  //           setVisible(false);
  //           console.log('Status has been Uploaded');
  //         });
  //       });


  //     }).catch((err) => {
  //       setVisible(false);
  //       console.log('error: ', err);
  //     });


  //   }).catch((err) => {
  //     console.log(err);
  //   });

  // };


  //v2 just comment
  const uploadImage = async (uri, type) => {
    let timestamp = Date.now();

    const pushId = database().ref('/shopData').push().key;

    // try {
    //   const dataToSend = {
    //     phoneNumber: auth().currentUser.phoneNumber,
    //     pushId: pushId,
    //     uri: uri,
    //     displayName: auth().currentUser.displayName,
    //     phoneNumberCurrentUser: auth().currentUser.phoneNumber,
    //     photoURL: auth().currentUser.photoURL,
    //     timestamp: timestamp,
    //     type,
    //     statusSeenFriends
    //   };

    //   const response = await fetch('http://192.168.1.3:3000/get-data', {
    //     method: 'post',
    //     headers: {
    //       'Content-Type': 'application/json',

    //     },
    //     body: JSON.stringify(dataToSend),
    //   });

    //   console.log('response: ', response);

    //   if (response.ok) {
    //     setVisible(false);
    //     console.log('Data sent successfully to the server');
    //   }

    // } catch (error) {
    //   // Handle error
    //   console.error('Error sending data to server:', error);
    //   setVisible(false);
    // }

    storage().ref(`/status/${auth().currentUser.phoneNumber}/${pushId}`).putFile(uri).then(async () => {
      // console.log('Uploaded..');

      await storage().ref(`/status/${auth().currentUser.phoneNumber}/${pushId}`).getDownloadURL().then((url) => {

        // friends.forEach(friend => {

        firestore().collection("status").add({
          status: url,
          name: auth().currentUser.displayName,
          phoneNumber: auth().currentUser.phoneNumber,
          photoURL: auth().currentUser.photoURL,
          seen: false,
          type: type,
          timestamp: timestamp,
          currentSeen: false,
          statusSeenFriends,

        }).then(() => {
          setVisible(false);
          console.log('Status has been Uploaded');
        });

      }).catch((err) => {
        setVisible(false);
        console.log('error: ', err);
      });

      // });

    }).catch((err) => {
      console.log(err);
    });

  };

  useEffect(() => {
    console.log(visible, 'visible');
  }, [visible])

  useEffect(() => {
    const setFriendsStatusSeen = () => {

      // console.log(friends, 'statusSeenTempfriendsfriendfriernnds');
      const statusSeenTemp = friends.map((friend) => ({
        [friend.authId]: false,

      }));

      // console.log('statusSeenTemp: ', statusSeenTemp);

      setStatusSeenFriends(statusSeenTemp);
    }

    setFriendsStatusSeen();

  }, [friends])


  const gallery = async () => {
    const result = await launchImageLibrary({ mediaType: 'mixed' });
    let type;
    const galleryData = result.assets.map(data => {
      return data.uri;
    })
    // console.log('imageGallery: ', galleryData);
    // console.log('result: ', result);
    // console.log('imageGalleryimage[0]: ', galleryData[0]);

    setGalleryData(galleryData[0]);
    setVisible(true);

    if (galleryData[0].toString().endsWith(".jpg") || galleryData[0].toString().endsWith(".jpeg") || galleryData[0].toString().endsWith(".png")) {
      //photo
      type = 'photo'
      await uploadImage(galleryData[0], type)
    } else if (galleryData[0].toString().endsWith(".3gp") || galleryData[0].toString().endsWith(".mp4")) {
      //video
      type = 'video'
      await uploadImage(galleryData[0], type)
    }

    // await uploadImage(galleryData[0])

  }


  const storeMystatusToFirebase = async (url, type, timestamp) => {

    await firestore().collection("myStatus").doc(auth()?.currentUser?.phoneNumber).collection("myStatus").add({
      status: url,
      name: auth().currentUser.displayName,
      phoneNumber: auth().currentUser.phoneNumber,
      photoURL: auth().currentUser.photoURL,
      seen: false,
      type: type,
      timestamp: timestamp,

    }).then(() => {
      console.log('Status has been Updated');
    });
  }

  const storeDataLocally = async (value, type) => {
    try {
      const firstPair = ["statusCurrentUser", value]
      const secondPair = ["type", type]
      await AsyncStorage.multiSet([firstPair, secondPair]);
      console.log('Status saved locally successfull');
    } catch (e) {
      // saving error
    }
  };


  const getDataLocally = async () => {
    try {
      const value = await AsyncStorage.multiGet(["statusCurrentUser", "type"]);
      if (value !== null) {
        // value previously stored
        // console.log('getvaluelocally: ', value);
        // setStatusLocally(value);
        setStatusLocally({
          ...statusLocally,
          currentUserStatus: value[0][1],
          type: value[1][1]
        });
      } else {
        setStatusLocally('');
      }

    } catch (e) {
      // error reading value
    }
  };


  const contextValue = {
    type,
    setType,
    callType,
    pc,
    leave,
    collectIceCandidates,
    connecting,
    getCaller,
    setGetCaller,
    setupWebrtc,
    localStream,
    setLocalStream,
    remoteStream,
    setRemoteStream,
    stream,
    setStream,
    configuration,
    callerDetails,
    setCallerDetails,
    friends,
    setFriends,
    setStatusUnSeen,
    statusUnSeen,
    currentIndex,
    setCurrentIndex,
    gallery,
    galleryData,
    setGalleryData,
    getDataLocally,
    statusLocally,
    visible,
    setVisible,
    setStatusSeen,
    statusSeen
  };

  return (
    <MyContext.Provider value={contextValue}>
      {children}
    </MyContext.Provider>
  );
};

export default MyProvider;
