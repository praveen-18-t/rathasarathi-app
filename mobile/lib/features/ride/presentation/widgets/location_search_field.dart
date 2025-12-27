import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';

import '../../../../core/theme/app_theme.dart';

class LocationSearchField extends StatelessWidget {
  final TextEditingController controller;
  final String hintText;
  final IconData prefixIcon;
  final Color prefixColor;
  final Function(LatLng, String) onLocationSelected;

  const LocationSearchField({
    super.key,
    required this.controller,
    required this.hintText,
    required this.prefixIcon,
    required this.prefixColor,
    required this.onLocationSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.backgroundLight,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Icon(
              prefixIcon,
              color: prefixColor,
              size: 20,
            ),
          ),
          Expanded(
            child: TextField(
              controller: controller,
              decoration: InputDecoration(
                hintText: hintText,
                border: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(vertical: 14),
              ),
              onTap: () {
                _showSearchBottomSheet(context);
              },
              readOnly: true,
            ),
          ),
        ],
      ),
    );
  }

  void _showSearchBottomSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.9,
        minChildSize: 0.5,
        maxChildSize: 0.95,
        expand: false,
        builder: (context, scrollController) {
          return _SearchLocationSheet(
            hintText: hintText,
            scrollController: scrollController,
            onLocationSelected: (location, address) {
              Navigator.pop(context);
              onLocationSelected(location, address);
            },
          );
        },
      ),
    );
  }
}

class _SearchLocationSheet extends StatefulWidget {
  final String hintText;
  final ScrollController scrollController;
  final Function(LatLng, String) onLocationSelected;

  const _SearchLocationSheet({
    required this.hintText,
    required this.scrollController,
    required this.onLocationSelected,
  });

  @override
  State<_SearchLocationSheet> createState() => _SearchLocationSheetState();
}

class _SearchLocationSheetState extends State<_SearchLocationSheet> {
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> _suggestions = [];

  @override
  void initState() {
    super.initState();
    // Load recent searches
    _suggestions = [
      {
        'name': 'Hitech City',
        'address': 'Hitech City, Hyderabad, Telangana',
        'lat': 17.4400,
        'lng': 78.3489,
      },
      {
        'name': 'Gachibowli',
        'address': 'Gachibowli, Hyderabad, Telangana',
        'lat': 17.4401,
        'lng': 78.3489,
      },
      {
        'name': 'Banjara Hills',
        'address': 'Banjara Hills, Hyderabad, Telangana',
        'lat': 17.4156,
        'lng': 78.4347,
      },
    ];
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          // Handle bar
          Container(
            width: 40,
            height: 4,
            margin: const EdgeInsets.only(bottom: 16),
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(2),
            ),
          ),

          // Search Field
          Container(
            decoration: BoxDecoration(
              color: AppColors.backgroundLight,
              borderRadius: BorderRadius.circular(12),
            ),
            child: TextField(
              controller: _searchController,
              autofocus: true,
              decoration: InputDecoration(
                hintText: widget.hintText,
                prefixIcon: const Icon(Icons.search),
                border: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 14,
                ),
              ),
              onChanged: (value) {
                // TODO: Implement place search
              },
            ),
          ),

          const SizedBox(height: 16),

          // Suggestions List
          Expanded(
            child: ListView.builder(
              controller: widget.scrollController,
              itemCount: _suggestions.length,
              itemBuilder: (context, index) {
                final suggestion = _suggestions[index];
                return ListTile(
                  leading: Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.primary.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(
                      Icons.location_on,
                      color: AppColors.primary,
                    ),
                  ),
                  title: Text(suggestion['name']),
                  subtitle: Text(
                    suggestion['address'],
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  onTap: () {
                    widget.onLocationSelected(
                      LatLng(suggestion['lat'], suggestion['lng']),
                      suggestion['address'],
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
