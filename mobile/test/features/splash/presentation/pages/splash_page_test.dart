import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import 'package:ratha_sarathi/features/splash/presentation/pages/splash_page.dart';
import 'package:ratha_sarathi/core/theme/app_theme.dart';

void main() {
  group('SplashPage', () {
    testWidgets('renders splash screen with logo and app name', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: SplashPage(),
        ),
      );

      // Check for app name
      expect(find.text('Ratha Sarathi'), findsOneWidget);

      // Check for tagline
      expect(find.text('Ride • Rent • Earn'), findsOneWidget);

      // Check for loading indicator
      expect(find.byType(CircularProgressIndicator), findsOneWidget);

      // Check for car icon
      expect(find.byIcon(Icons.directions_car_rounded), findsOneWidget);
    });

    testWidgets('has gradient background', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: SplashPage(),
        ),
      );

      final container = tester.widget<Container>(
        find.byType(Container).first,
      );

      expect(container.decoration, isA<BoxDecoration>());
      final decoration = container.decoration as BoxDecoration;
      expect(decoration.gradient, isNotNull);
    });

    testWidgets('animations start on init', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: SplashPage(),
        ),
      );

      // Initial state before animation
      await tester.pump();

      // After some animation frames
      await tester.pump(const Duration(milliseconds: 500));

      // Logo should be partially visible
      expect(find.byIcon(Icons.directions_car_rounded), findsOneWidget);
    });
  });
}
