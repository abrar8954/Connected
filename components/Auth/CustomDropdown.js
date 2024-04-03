import React, {useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TextInput,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {Colors} from '../../utils/colors';

const CustomDropdown = ({options, onSelect, countryCode}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchInputWidth = useRef(new Animated.Value(0)).current;
  const headerTextOpacity = useRef(new Animated.Value(1)).current;
  const searchRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    return options.filter(item => {
      return item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
    });
  }, [options, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  const slideAnim = useRef(new Animated.Value(0)).current;

  const toggleSearch = () => {
    setShowSearch(!showSearch);
    clearSearch();
    searchRef.current?.focus();

    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: 1000,
        duration: 500,
        useNativeDriver: false,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: false,
      }),
      // Animated.timing(headerTextOpacity, {
      //   toValue: !showSearch ? 0 : 1,
      //   duration: 500,
      //   useNativeDriver: true,
      // }),
    ]).start();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setModalVisible(true)}>
        <Text
          style={{
            color: '#454444',
            textAlign: 'center',
            fontWeight: 500,
            fontSize: 18,
          }}>
          {countryCode.name ? countryCode.name : 'Choose a country'}
        </Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Animated.View
              style={{
                width: slideAnim,
                position: 'absolute',
                height: '100%',
                backgroundColor: 'rgb(240,240,240)',
                zIndex: 2,
              }}
            />
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                columnGap: 20,
                maxWidth: '80%',
              }}>
              <TouchableOpacity
                onPress={() =>
                  showSearch ? toggleSearch() : setModalVisible(false)
                }>
                <Icon name="arrow-back" size={30} color="#000" />
              </TouchableOpacity>
              {showSearch ? (
                <TextInput
                  ref={searchRef}
                  style={styles.searchInput}
                  placeholderTextColor="#000"
                  placeholder="Search"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              ) : (
                <Text style={styles.headerText}>Choose a country</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => {
                if (showSearch) {
                  clearSearch();
                } else {
                  toggleSearch();
                }
              }}>
              {showSearch ? (
                <MaterialIcon name="clear" size={28} color="#000" />
              ) : (
                <Icon name="search" size={28} color="#000" />
              )}
            </TouchableOpacity>
          </View>
          {filteredItems.length === 0 && (
            <View
              style={{
                width: '100%',
                paddingHorizontal: 10,
              }}>
              <Text
                style={{
                  color: 'black',
                  fontSize: 20,
                  textAlign: 'center',
                  fontWeight: 500,
                  borderBottomWidth: 0.5,
                  paddingVertical: 20,
                }}>
                No matches found
              </Text>
            </View>
          )}
          <FlatList
            data={filteredItems}
            style={{width: '100%'}}
            keyExtractor={item => item.code}
            renderItem={({item}) => (
              <TouchableOpacity
                style={styles.optionItem}
                onPress={() => {
                  onSelect(item);
                  setModalVisible(false);
                }}>
                <Text style={{fontSize: 18}}>{item.emoji}</Text>
                <Text style={{color: 'black', fontSize: 16, fontWeight: 500}}>
                  {filteredItems.length === 0 ? 'No matches found' : item.name}
                </Text>
                <Text style={{color: '#575757', fontSize: 18, fontWeight: 500}}>
                  {item.dial_code}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  dropdownButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: 'black',
    width: 300,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgb(255, 255, 255)',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 12,
    backgroundColor: 'rgb(240,240,240)',
    display: 'flex',
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 85,
  },
  headerText: {
    fontSize: 20,
    color: 'black',
  },
  searchInput: {
    fontSize: 20,
    paddingHorizontal: 8,
    color: '#000',
  },
  optionItem: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'gray',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default CustomDropdown;
