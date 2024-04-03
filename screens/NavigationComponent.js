import { StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useContext, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import auth from '@react-native-firebase/auth';
import { useDispatch, useSelector } from 'react-redux';
import { setLoginFlowComplete, setUser } from '../redux/slices/auth';
import Login from './Auth/Login';
import Authenticated from './Auth/Authenticated';
import UploadScreen from './Auth/UploadScreen';
import Home from './home/Home';
import ChatDetailScreen from './ChatScreen';
import Settings from './Settings';
import Chats from './home/ChatsList';
import ContactsList from './ContactsList';
import MainScreen from './video_calling/MainScreen';
import MyContext from './MyContext';
import firestore from '@react-native-firebase/firestore';
import IncomingCallScreen from './video_calling/IncomingCallScreen';
import WebrtcRoomScreen from './video_calling/WebrtcRoomScreen';
import Call from '../components/Call';
import notifee, { AndroidImportance } from '@notifee/react-native';
import SplashScreen from 'react-native-splash-screen'
import {
  mediaDevices,
  RTCPeerConnection,
  RTCView,
  RTCIceCandidate,
  RTCSessionDescription,
  MediaStream,
} from 'react-native-webrtc';
import OutgoingCallScreen from './video_calling/OutgoingCallScreen';
import StatusFullScreen from './home/updates_screen/StatusFullScreen';
import MyStatus from './home/updates_screen/MyStatus';

// const configuration = {
//   "iceServers": [
//     {
//       "url": 'stun:stun.l.google.com:19302'
//     }
//   ]
// };

const NavigationComponent = () => {
  const Stack = createNativeStackNavigator();
  const dispatch = useDispatch();
  const loginFlowComplete = useSelector(state => state.auth.loginFlowComplete);
  const user = useSelector(state => state.auth.user);
  const { type, setType, callType, pc, leave, connecting, localStream, remoteStream, setLocalStream, stream, setRemoteStream, configuration, collectIceCandidates, setupWebrtc, setCallerDetails, callerDetails, } = useContext(MyContext);
  // const [callerId, setCallerId] = useState('callerId');
  const [localMicOn, setlocalMicOn] = useState(true);
  const [localWebcamOn, setlocalWebcamOn] = useState(true);
  const [activeCall, setActiveCall] = useState(false);
  const [CallNotification, setCallNotification] = useState(false);
  
  useEffect(() => {
    const user = auth().currentUser;
    if (user) {
      const userObj = {
        uid: user.uid,
        displayName: user.displayName,
        phoneNumber: user.phoneNumber,
        profilePhoto: user.photoURL,
      };
      if (user.displayName) {
        dispatch(setLoginFlowComplete(true));
      }
      dispatch(setUser(userObj));
      // console.log(userObj, 'userObj');
      // console.log(user.photoURL, 'PFP');
    }
  }, []);

  useEffect(() => {

    // const cRef = firestore().collection('meet').doc('chatId');
    const cRef = firestore().collection("videoCalls").doc(auth()?.currentUser?.phoneNumber);
    // console.log(cRef, '----------------cRef------------');
    const subscribe = cRef.onSnapshot(snapshot => {
      const data = snapshot.data();
      // console.log(data, '----data-----');
      if (pc.current && !pc.current.remoteDescription && data && data.answer) {
        pc.current.setRemoteDescription(new RTCSessionDescription(data.answer));
      }
      // setCallerId(data?.callerId);
      setCallerDetails({
        ...callerDetails,
        callerId: data?.callerId,
        callerImage: data?.callerImage,
        callerName: data?.callerName
      })
      setActiveCall(data?.activeCall);
      console.log(data && data.offer && !connecting.current && data.activeCall, '---data && data.offer && !connecting.current && data.activeCallrr-----');
      if (data && data.offer && !connecting.current && data.activeCall) {
        setType('INCOMING_CALL')
        // setCallType(data.callType)
        callType.current = data.callType
      }

      // if (data && !data?.activeCall) {
      //   leave()
      //   setType('CHATSC')
      // }

    });

    const subscribeDelete = cRef.collection(callerDetails.callerId).onSnapshot(snapshot => {
      snapshot.docChanges().forEach(change => {
        if (change.type == 'removed') {
          // hangup()
        }
      })
    })

    return () => {
      subscribe()
      subscribeDelete()
    }

  }, [])


  useEffect(() => {
    if (callerDetails.callerId) {
      const cRefActiveCall = firestore().collection("videoCalls").doc(callerDetails.callerId);
      const subscribeActiveCall = cRefActiveCall.onSnapshot(snapshot => {
        const data = snapshot.data();

        if (CallNotification) {
          if (data && !data?.activeCall && activeCall) {
            leave()
            setType('CHATSC')
          }
        } else {

          if (data && !data?.activeCall) {
            leave()
            setType('CHATSC')
          }
        }


      });

      const subscribeDeleteActiveCall = cRefActiveCall.collection(callerDetails.callerId).onSnapshot(snapshot => {
        snapshot.docChanges().forEach(change => {
          if (change.type == 'removed') {
            // hangup()
          }
        })
      })

      return () => {

        subscribeActiveCall()
        subscribeDeleteActiveCall()

      }
    }


  }, [callerDetails.callerId])


  async function callJoin() {

    // console.log("Joining the call");
    connecting.current = true;

    // const cRef = firestore().collection('meet').doc('chatId');
    // const cRef = firestore().collection("videoCalls").doc(participant.id + auth().currentUser.phoneNumber);
    console.log(callerDetails.callerId, '-----------------------callerId');
    // const cRef = firestore().collection("videoCalls").doc(callerId);
    // const cRefCurrent = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);

    const cRef = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    const cRefParticipant = firestore().collection("videoCalls").doc(callerDetails.callerId);
    const offer = (await cRef.get()).data()?.offer;

    // const cRefCurrent = firestore().collection("videoCalls").doc(auth().currentUser.phoneNumber);
    // const cRef = firestore().collection("videoCalls").doc(callerId);
    // const offer = (await cRefCurrent.get()).data()?.offer;

    // console.log(participant.id + auth().currentUser.phoneNumber, ' participant.id + auth().currentUser.phoneNumber');

    if (offer) {
      console.log(offer, '-----------------------offer');
      await setupWebrtc();

      collectIceCandidates(cRef, cRefParticipant, auth().currentUser.phoneNumber, callerDetails.callerId);

      if (pc.current) {

        console.log(pc.current, '-----------------------pc.current');
        console.log(auth().currentUser.phoneNumber, '-----------------------auth().currentUser.phoneNumber');
        pc.current.setRemoteDescription(new RTCSessionDescription(offer));

        const answer = await pc.current.createAnswer();
        pc.current.setLocalDescription(answer)
        const cWithAnswer = {
          answer: {
            type: answer.type,
            sdp: answer.sdp,
          },
          activeCall: true,
          callerId: auth().currentUser.phoneNumber,
          callerImage: auth().currentUser.photoURL,
          callerName: auth().currentUser.displayName
        };

        // cRef.set(cWithAnswer);
        cRefParticipant.set(cWithAnswer);

      }

    }

    // incrementCount();
  }

  // const collectIceCandidates = async (cRef, localName, remoteName) => {
  //   console.log('localName: ', localName);
  //   console.log('remoteName: ', remoteName);
  //   const docId = localName + remoteName;

  //   const candidateCollection = cRef.collection(docId);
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

  async function switchCamera() {
    let isFrontCam = true;

    try {
      // Taken from above, we don't want to flip if we don't have another camera.
      if (cameraCount < 2) { return; };

      const videoTrack = await localStream.getVideoTracks()[0];
      videoTrack._switchCamera();

      isFrontCam = !isFrontCam;
    } catch (err) {
      // Handle Error
      console.log(err);
    };
  }

  // Enable/Disable Camera
  function toggleCamera() {
    localWebcamOn ? setlocalWebcamOn(false) : setlocalWebcamOn(true);
    localStream.getVideoTracks().forEach((track) => {
      localWebcamOn ? (track.enabled = false) : (track.enabled = true);
    });
  }

  // Enable/Disable Mic
  function toggleMic() {
    localMicOn ? setlocalMicOn(false) : setlocalMicOn(true);
    localStream.getAudioTracks().forEach((track) => {
      localMicOn ? (track.enabled = false) : (track.enabled = true);
    });
  }



  // Bootstrap sequence function
  async function bootstrap() {
    const initialNotification = await notifee.getInitialNotification();

    if (initialNotification) {
      console.log('Notification caused application to open', initialNotification.notification);
      console.log('Press action used to open the app', initialNotification.pressAction);
      setCallNotification(true)
    }
  }

  useEffect(() => {
    bootstrap()
      .then()
      .catch(console.error);
  }, []);


  if (activeCall) {

    return (
      <View style={{ flex: 1 }}>
        {
          type == 'INCOMING_CALL' ?
            <IncomingCallScreen setType={setType} otherUserId={callerDetails.callerId} callJoin={callJoin} />
            :
            type == 'WEBRTC_ROOM' && callType.current == 'Video' ?
              <WebrtcRoomScreen localStream={localStream} remoteStream={remoteStream} localMicOn={localMicOn}
                setLocalStream={setLocalStream} toggleMic={toggleMic} localWebcamOn={localWebcamOn}
                toggleCamera={toggleCamera} switchCamera={switchCamera} leave={leave} />
              : type == 'WEBRTC_ROOM' && callType.current == 'Voice' ?
                <Call
                  name={callerDetails.callerName}
                  image={callerDetails.callerImage}
                  isModalVisible={true}
                  leave={leave}
                  localStream={localStream}
                  remoteStream={remoteStream}
                  localMicOn={localMicOn}
                  localWebcamOn={localWebcamOn}
                  toggleMic={toggleMic}
                // count={count}
                // handleCallPress={handleCallPress}
                />
                : null
        }
      </View>
    )

  }


  if (!user) {

    return (
      <NavigationContainer>

        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
        </Stack.Navigator>


      </NavigationContainer>
    );

  } else if (!loginFlowComplete) {
    return (
      <NavigationContainer>

        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Authenticated" component={Authenticated} />
          <Stack.Screen name="Profile Picture" component={UploadScreen} />
        </Stack.Navigator>

      </NavigationContainer>

    );

  } else {

    // SplashScreen.hide();

    return (
      <NavigationContainer>

        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Settings" component={Settings} />
          <Stack.Screen name="ChatScreen" component={ChatDetailScreen} />
          <Stack.Screen name="ContactsList" component={ContactsList} />
          <Stack.Screen name="StatusFullScreen" component={StatusFullScreen} />
          <Stack.Screen name="MyStatus" component={MyStatus} />
          {/* <Stack.Screen name="VideoCall" component={MainScreen} /> */}
          {/* <Stack.Screen name="Settings" component={Settings} /> */}
        </Stack.Navigator>

      </NavigationContainer>
    );
  }




  return (
    <NavigationContainer>
      {!user ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
        </Stack.Navigator>
      ) : !loginFlowComplete ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Authenticated" component={Authenticated} />
          <Stack.Screen name="Profile Picture" component={UploadScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Settings" component={Settings} />
          <Stack.Screen name="ChatScreen" component={ChatDetailScreen} />
          <Stack.Screen name="ContactsList" component={ContactsList} />
          {/* <Stack.Screen name="VideoCall" component={MainScreen} /> */}
          {/* <Stack.Screen name="Settings" component={Settings} /> */}
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};

export default NavigationComponent;

const styles = StyleSheet.create({});
