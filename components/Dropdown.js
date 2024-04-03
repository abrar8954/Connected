import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  FlatList,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import React, {useState, useEffect} from 'react';

const Dropdown = ({options, setDropDownVisible, dropDownVisible}) => {
  const [slideAnimation] = useState(new Animated.Value(0));
  const [opacityAnimation] = useState(new Animated.Value(0));
  const [modalVisible, setModalVisible] = useState(dropDownVisible);

  useEffect(() => {
    if (dropDownVisible) {
      setModalVisible(true);

      Animated.timing(slideAnimation, {
        toValue: options.length * 40,
        duration: 200,
        useNativeDriver: false,
      }).start();
      Animated.timing(opacityAnimation, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(slideAnimation, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
      Animated.timing(opacityAnimation, {
        toValue: 0,
        duration: 150,
        useNativeDriver: false,
      }).start();

      setTimeout(() => {
        setModalVisible(false);
      }, 500);
    }
  }, [dropDownVisible]);

  const closeDropdown = () => {
    setDropDownVisible(false);
  };

  return (
    <Modal transparent={true} visible={modalVisible} animationType="none">
      <TouchableWithoutFeedback onPress={closeDropdown}>
        <View style={styles.modalContainer}>
          <Animated.View
            style={[
              styles.container,
              {
                height: slideAnimation,
                opacity: opacityAnimation,
              },
            ]}>
            <FlatList
              data={options}
              keyExtractor={item => item.title}
              renderItem={({item}) => (
                <TouchableOpacity
                  key={item.title}
                  disabled={!dropDownVisible}
                  onPress={() => {
                    item.handler();
                    closeDropdown();
                  }}
                  style={{
                    justifyContent: 'center',
                    height: 40,
                  }}>
                  <Animated.Text
                    style={{
                      color: 'black',
                      fontSize: 18,
                      opacity: opacityAnimation,
                    }}>
                    {item.title}
                  </Animated.Text>
                </TouchableOpacity>
              )}
            />
          </Animated.View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default Dropdown;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0)',
  },
  container: {
    zIndex: 10,
    position: 'absolute',
    right: 5,
    top: 60,
    width: 200,
    paddingHorizontal: 10,
    backgroundColor: '#e6e6e6',
    borderRadius: 5,
  },
});
