import React, { useEffect, useState, useRef } from 'react';
import {
    Platform,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    View,
    Text,
    TouchableOpacity,
} from 'react-native';
// import TextInputContainer from '../reusable_components/TextInputContainer';
// import CallEnd from '../../assets/icons/video_calling/CallEnd';
// import CallAnswer from '../../assets/icons/video_calling/CallAnswer';
// import MicOn from '../../assets/icons/video_calling/MicOn';
// import MicOff from '../../assets/icons/video_calling/MicOff';
// import VideoOn from '../../assets/icons/video_calling/VideoOn';
// import VideoOff from '../../assets/icons/video_calling/VideoOff';
// import CameraSwitch from '../../assets/icons/video_calling/CameraSwitch';
// import IconContainer from '../reusable_components/IconContainer';
import SocketIOClient from 'socket.io-client'; // import socket io
// import WebRTC 
import {
    mediaDevices,
    RTCPeerConnection,
    RTCView,
    RTCIceCandidate,
    RTCSessionDescription,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import JoinScreen from './JoinScreen';
import OutgoingCallScreen from './OutgoingCallScreen';
import IncomingCallScreen from './IncomingCallScreen';
import WebrtcRoomScreen from './WebrtcRoomScreen';

const MainScreen = () => {
    const [type, setType] = useState('JOIN');

    const [callerId] = useState(
        Math.floor(100000 + Math.random() * 900000).toString(),
    );

    const otherUserId = useRef(null);

    // Stream of local user
    const [localStream, setlocalStream] = useState(null);

    /* When a call is connected, the video stream from the receiver is appended to this state in the stream*/
    const [remoteStream, setRemoteStream] = useState(null);

    // Handling Mic status
    const [localMicOn, setlocalMicOn] = useState(true);

    // Handling Camera status
    const [localWebcamOn, setlocalWebcamOn] = useState(true);

    // This establishes your WebSocket connection
    const socket = SocketIOClient('http://192.168.1.6:3000', {
        transports: ['websocket'],
        query: {
            callerId,
            /* We have generated this `callerId` in `JoinScreen` implementation */
        },
    });

    /* This creates an WebRTC Peer Connection, which will be used to set local/remote descriptions and offers. */
    const peerConnection = useRef(
        new RTCPeerConnection({
            iceServers: [
                {
                    urls: 'stun:stun.l.google.com:19302',
                },
                {
                    urls: 'stun:stun1.l.google.com:19302',
                },
                {
                    urls: 'stun:stun2.l.google.com:19302',
                },
            ],
        }),
    );

    useEffect(() => {
        socket.on('newCall', data => {
            /* This event occurs whenever any peer wishes to establish a call with you. */
        });

        socket.on('callAnswered', data => {
            /* This event occurs whenever remote peer accept the call. */
        });

        socket.on('ICEcandidate', data => {
            /* This event is for exchangin Candidates. */

        });

        let isFront = false;

        /*The MediaDevices interface allows you to access connected media inputs such as cameras and microphones. We ask the user for permission to access those media inputs by invoking the mediaDevices.getUserMedia() method. */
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
                .getUserMedia({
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
                })
                .then(stream => {
                    // Get local stream!
                    setlocalStream(stream);

                    for (const track of stream.getTracks()) {
                        peerConnection.current.addTrack(track, stream);
                    }
                    return peerConnection.current.createAnswer();

                    // setup stream listening
                    // peerConnection.current.addStream(stream);
                })
                .catch(error => {
                    // Log error
                });
        });

        console.log('---event.stream outside---');
        // peerConnection.current.onaddstream = event => {
        //   console.log(event.stream, '---event.stream inside---');
        //   setRemoteStream(event.stream);
        // };

        peerConnection.current.ontrack = function (event) {
            console.log(event.streams[0], '---event.stream inside---');
            setRemoteStream(event.streams[0]);
        };
        // peerConnection.current.onaddstream = event => {
        //   const [stream] = event.streams; // Use event.streams to access the added stream
        //   console.log(stream, '---event.streams inside---');
        //   setRemoteStream(stream);
        // };

        // peerConnection.current.addEventListener("addstream", (event) => {
        //   console.log(event.stream, '---event.stream inside---');
        //   setRemoteStream(event.stream);
        // });

        // peerConnection.current.ontrack = function(event) {
        //   console.log(event.stream, '---event.stream inside---');
        //     setRemoteStream(event.stream);
        // };

        // Setup ice handling
        peerConnection.current.onicecandidate = event => {

        };

        return () => {
            socket.off('newCall');
            socket.off('callAnswered');
            socket.off('ICEcandidate');
        };
    }, []);


    // useEffect(() => {
    //   peerConnection.current.ontrack = function (event) {
    //     console.log(event.streams[0], '---event.stream inside---');
    //     setRemoteStream(event.streams[0]);
    //   };
    // })

    let remoteRTCMessage = useRef(null);

    useEffect(() => {
        socket.on("newCall", (data) => {
            remoteRTCMessage.current = data.rtcMessage;
            otherUserId.current = data.callerId;
            setType("INCOMING_CALL");
        });

        socket.on("callAnswered", (data) => {
            // 7. When Alice gets Bob's session description, she sets that as the remote description with `setRemoteDescription` method.

            remoteRTCMessage.current = data.rtcMessage;
            peerConnection.current.setRemoteDescription(
                new RTCSessionDescription(remoteRTCMessage.current)
            );
            setType("WEBRTC_ROOM");
        });

        socket.on("ICEcandidate", (data) => {
            let message = data.rtcMessage;

            // When Bob gets a candidate message from Alice, he calls `addIceCandidate` to add the candidate to the remote peer description.

            if (peerConnection.current) {
                peerConnection?.current
                    .addIceCandidate(new RTCIceCandidate(message.candidate))
                    .then((data) => {
                        console.log("SUCCESS");
                    })
                    .catch((err) => {
                        console.log("Error", err);
                    });
            }
        });

        // Alice creates an RTCPeerConnection object with an `onicecandidate` handler, which runs when network candidates become available.
        peerConnection.current.onicecandidate = (event) => {
            if (event.candidate) {
                // Alice sends serialized candidate data to Bob using Socket
                sendICEcandidate({
                    calleeId: otherUserId.current,
                    rtcMessage: {
                        label: event.candidate.sdpMLineIndex,
                        id: event.candidate.sdpMid,
                        candidate: event.candidate.candidate,
                    },
                });
            } else {
                console.log("End of candidates.");
            }
        };
    }, []);

    function sendICEcandidate(calleeId, rtcMessage) {
        console.log('senice');
        // Replace 'socket' with your actual Socket.IO connection object
        const message = {
            type: 'ice-candidate',
            to: calleeId, // The ID of the other user (Bob)
            candidate: rtcMessage,
        };

        socket.emit('ice-candidate', message);
    }

    async function processCall() {
        // 1. Alice runs the `createOffer` method for getting SDP.
        const sessionDescription = await peerConnection.current.createOffer();

        // 2. Alice sets the local description using `setLocalDescription`.
        await peerConnection.current.setLocalDescription(sessionDescription);

        // 3. Send this session description to Bob uisng socket
        sendCall({
            calleeId: otherUserId.current,
            rtcMessage: sessionDescription,
        });
    }

    async function processAccept() {
        // 4. Bob sets the description, Alice sent him as the remote description using `setRemoteDescription()`
        peerConnection.current.setRemoteDescription(
            new RTCSessionDescription(remoteRTCMessage.current)
        );

        // 5. Bob runs the `createAnswer` method
        const sessionDescription = await peerConnection.current.createAnswer();

        // 6. Bob sets that as the local description and sends it to Alice
        await peerConnection.current.setLocalDescription(sessionDescription);
        answerCall({
            callerId: otherUserId.current,
            rtcMessage: sessionDescription,
        });
    }

    function answerCall(data) {
        socket.emit("answerCall", data);
    }

    function sendCall(data) {
        socket.emit("call", data);
    }


    // Switch Camera
    function switchCamera() {
        localStream.getVideoTracks().forEach((track) => {
            track._switchCamera();
        });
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

    // Destroy WebRTC Connection
    function leave() {
        peerConnection.current.close();
        setlocalStream(null);
        setType("JOIN");
    }

    useEffect(() => {
        InCallManager.start();
        InCallManager.setKeepScreenOn(true);
        InCallManager.setForceSpeakerphoneOn(true);

        return () => {
            InCallManager.stop();
        };
    }, []);
    return (
        // <View style={{ flex: 1 }}>
        //     {
        //         type == 'JOIN' ?
        //             <JoinScreen setType={setType} callerId={callerId} otherUserId={otherUserId} processCall={processCall}/>
        //             :
        //             type == 'OUTGOING_CALL' ?
        //                 <OutgoingCallScreen setType={setType} otherUserId={otherUserId} />
        //                 :
        //                 type == 'INCOMING_CALL' ?
        //                     <IncomingCallScreen setType={setType} otherUserId={otherUserId} processAccept={processAccept}/>
        //                     :
        //                     type == 'WEBRTC_ROOM' ?
        //                         <WebrtcRoomScreen localStream={localStream} remoteStream={remoteStream} localMicOn={localMicOn} 
        //                         setlocalStream={setlocalStream} toggleMic={toggleMic} localWebcamOn={localWebcamOn} 
        //                         toggleCamera={toggleCamera} switchCamera={switchCamera} leave={leave}/>
        //                         : null
        //     }
        // </View>
        <View>
            
        </View>
    )
}

export default MainScreen;