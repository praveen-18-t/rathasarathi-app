import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthInterceptor extends Interceptor {
  final SharedPreferences _sharedPreferences;

  AuthInterceptor(this._sharedPreferences);

  static const String accessTokenKey = 'access_token';
  static const String refreshTokenKey = 'refresh_token';

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final token = _sharedPreferences.getString(accessTokenKey);
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    if (err.response?.statusCode == 401) {
      // Token expired - attempt refresh
      final refreshToken = _sharedPreferences.getString(refreshTokenKey);
      if (refreshToken != null) {
        try {
          final response = await _refreshToken(refreshToken);
          if (response.statusCode == 200) {
            final newAccessToken = response.data['accessToken'];
            final newRefreshToken = response.data['refreshToken'];

            await _sharedPreferences.setString(accessTokenKey, newAccessToken);
            await _sharedPreferences.setString(
                refreshTokenKey, newRefreshToken);

            // Retry original request
            err.requestOptions.headers['Authorization'] =
                'Bearer $newAccessToken';
            final retryResponse = await Dio().fetch(err.requestOptions);
            return handler.resolve(retryResponse);
          }
        } catch (e) {
          // Refresh failed - clear tokens
          await _sharedPreferences.remove(accessTokenKey);
          await _sharedPreferences.remove(refreshTokenKey);
        }
      }
    }
    handler.next(err);
  }

  Future<Response> _refreshToken(String refreshToken) async {
    final dio = Dio();
    return dio.post(
      '${_sharedPreferences.getString('base_url') ?? ''}/auth/refresh-token',
      data: {'refreshToken': refreshToken},
    );
  }
}
