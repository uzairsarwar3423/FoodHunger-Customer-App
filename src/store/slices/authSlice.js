import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import storageService from '../../services/storageService';
import authApi from '../../api/endpoints/auth';
import userApi from '../../api/endpoints/user';

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const response = await authApi.login(credentials.identifier, credentials.password);
        const { accessToken, refreshToken, user } = response.data; // response is the body { status, data: { ... } }
        await storageService.saveToken(accessToken);
        await storageService.saveRefreshToken(refreshToken);
        return { user, token: accessToken };
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
    }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
    try {
        const response = await authApi.register(userData);
        const { accessToken, refreshToken, user } = response.data;
        await storageService.saveToken(accessToken);
        await storageService.saveRefreshToken(refreshToken);
        return { user, token: accessToken };
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
    }
});

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
    try {
        const token = await storageService.getToken();
        if (token) {
            // In a real app, call a 'me' endpoint to get user data
            // const response = await authApi.getMe();
            return { user: { id: 1, name: 'John Doe', email: 'john@example.com' }, token };
        }
        return null;
    } catch (err) {
        return rejectWithValue(err.message);
    }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (userData, { rejectWithValue }) => {
    try {
        const response = await userApi.updateProfile(userData);
        return response.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
    }
});

export const uploadAvatar = createAsyncThunk('auth/uploadAvatar', async (formData, { rejectWithValue }) => {
    try {
        const response = await userApi.uploadAvatar(formData);
        return response.data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || err.message);
    }
});

export const logout = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
    try {
        const refreshToken = await storageService.getRefreshToken();
        if (refreshToken) {
            // Attempt to blacklist the token on the server, but don't block locally if it fails
            await authApi.logout(refreshToken).catch(err => {
                console.warn('[Auth Slice] Server logout failed:', err.message);
            });
        }
    } finally {
        // Always clear tokens locally
        await storageService.removeToken();
        await storageService.removeRefreshToken();
    }
});


const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
    },
    reducers: {
        updateToken: (state, action) => {
            state.token = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadUser.pending, (state) => { state.isLoading = true; })
            .addCase(loadUser.fulfilled, (state, action) => {
                state.isLoading = false;
                if (action.payload) {
                    state.user = action.payload.user;
                    state.token = action.payload.token;
                    state.isAuthenticated = true;
                }
            })
            .addCase(login.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(login.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(register.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(register.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(updateProfile.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = { ...state.user, ...action.payload };
            })
            .addCase(updateProfile.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(uploadAvatar.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(uploadAvatar.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = { ...state.user, avatarUrl: action.payload.avatarUrl };
            })
            .addCase(uploadAvatar.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                state.isLoading = false;
            })
            .addCase(logout.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(logout.rejected, (state) => {
                // Even if the API call fails, we still logout the user locally
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                state.isLoading = false;
            });
    },
});

export const { clearError, updateToken } = authSlice.actions;
export default authSlice.reducer;
