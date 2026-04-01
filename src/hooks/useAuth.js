import { useSelector, useDispatch } from 'react-redux';
import {
    login as loginThunk,
    register as registerThunk,
    logout as logoutAction
} from '../store/slices/authSlice';

export const useAuth = () => {
    const dispatch = useDispatch();
    const { user, isAuthenticated, isLoading, error } = useSelector((state) => state.auth);

    const login = async (credentials) => {
        return dispatch(loginThunk(credentials));
    };

    const register = async (userData) => {
        return dispatch(registerThunk(userData));
    };

    const logout = () => {
        dispatch(logoutAction());
    };

    return {
        user,
        isAuthenticated,
        isLoading,
        error,
        login,
        register,
        logout,
    };
};

export default useAuth;
