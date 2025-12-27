import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../../core/theme/app_theme.dart';

class PhoneInputField extends StatelessWidget {
  final TextEditingController controller;
  final String countryCode;
  final ValueChanged<String> onCountryCodeChanged;
  final String? Function(String?)? validator;

  const PhoneInputField({
    super.key,
    required this.controller,
    required this.countryCode,
    required this.onCountryCodeChanged,
    this.validator,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.divider),
      ),
      child: Row(
        children: [
          // Country Code Selector
          InkWell(
            onTap: () => _showCountryCodePicker(context),
            borderRadius: const BorderRadius.only(
              topLeft: Radius.circular(12),
              bottomLeft: Radius.circular(12),
            ),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
              decoration: const BoxDecoration(
                border: Border(right: BorderSide(color: AppColors.divider)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    _getFlagEmoji(countryCode),
                    style: const TextStyle(fontSize: 24),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    countryCode,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                  const SizedBox(width: 4),
                  const Icon(Icons.arrow_drop_down, size: 20),
                ],
              ),
            ),
          ),

          // Phone Number Input
          Expanded(
            child: TextFormField(
              controller: controller,
              keyboardType: TextInputType.phone,
              maxLength: 10,
              style: Theme.of(context).textTheme.titleMedium,
              decoration: const InputDecoration(
                hintText: 'Phone Number',
                counterText: '',
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: EdgeInsets.symmetric(horizontal: 16),
              ),
              inputFormatters: [
                FilteringTextInputFormatter.digitsOnly,
              ],
              validator: validator,
            ),
          ),
        ],
      ),
    );
  }

  String _getFlagEmoji(String countryCode) {
    switch (countryCode) {
      case '+91':
        return '🇮🇳';
      case '+1':
        return '🇺🇸';
      case '+44':
        return '🇬🇧';
      case '+971':
        return '🇦🇪';
      default:
        return '🌍';
    }
  }

  void _showCountryCodePicker(BuildContext context) {
    final countryCodes = [
      {'code': '+91', 'country': 'India', 'flag': '🇮🇳'},
      {'code': '+1', 'country': 'United States', 'flag': '🇺🇸'},
      {'code': '+44', 'country': 'United Kingdom', 'flag': '🇬🇧'},
      {'code': '+971', 'country': 'UAE', 'flag': '🇦🇪'},
      {'code': '+65', 'country': 'Singapore', 'flag': '🇸🇬'},
      {'code': '+61', 'country': 'Australia', 'flag': '🇦🇺'},
    ];

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Select Country',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 16),
            ...countryCodes.map((country) => ListTile(
                  leading: Text(country['flag']!,
                      style: const TextStyle(fontSize: 28)),
                  title: Text(country['country']!),
                  trailing: Text(
                    country['code']!,
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                  onTap: () {
                    onCountryCodeChanged(country['code']!);
                    Navigator.pop(context);
                  },
                )),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }
}
