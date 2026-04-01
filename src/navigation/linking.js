import * as Linking from 'expo-linking';

const prefix = Linking.createURL('/');

const linking = {
    prefixes: [prefix, 'foodhunger://', 'https://foodhunger.app', 'https://api.codewithuzair.cloud'],
    config: {
        screens: {
            // Main Tab Navigator Screens
            Home: {
                initialRouteName: 'HomeScreen',
                screens: {
                    HomeScreen: 'home',
                    Search: 'search',
                    RestaurantDetail: 'restaurant/:id',
                    Cart: 'cart-detail',
                    Checkout: 'checkout',
                    SelectAddress: 'select-address',
                    AddEditAddress: 'edit-address',
                    OrderSuccess: 'order-success',
                    OrderDetail: 'order-detail/:orderId',
                }
            },
            Orders: {
                initialRouteName: 'OrdersScreen',
                screens: {
                    OrdersScreen: 'orders',
                    OrderDetail: 'orders/:orderId',
                    TrackOrder: 'track-order/:orderId'
                }
            },
            Cart: {
                initialRouteName: 'CartScreen',
                screens: {
                    CartScreen: 'cart',
                    Checkout: 'cart/checkout',
                    OrderDetail: 'cart/order/:orderId'
                }
            },
            Profile: {
                initialRouteName: 'ProfileScreen',
                screens: {
                    ProfileScreen: 'profile',
                    EditProfile: 'profile/edit',
                    Favorites: 'profile/favorites',
                    Notifications: 'profile/notifications',
                    Settings: 'profile/settings',
                    ChangePassword: 'profile/change-password'
                }
            },
            // Auth Screens
            Login: 'login',
            Register: 'register',
            ForgotPassword: 'forgot-password',
        }
    }
};


export default linking;
