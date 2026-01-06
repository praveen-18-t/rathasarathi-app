import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';

import '../../../../core/config/app_config.dart';
import '../../../../core/theme/app_theme.dart';
import '../../domain/entities/vehicle_entity.dart';
import '../bloc/rental_bloc.dart';
import '../bloc/rental_event.dart';
import '../bloc/rental_state.dart';

class RentalBookingPage extends StatefulWidget {
  final VehicleEntity vehicle;

  const RentalBookingPage({
    super.key,
    required this.vehicle,
  });

  @override
  State<RentalBookingPage> createState() => _RentalBookingPageState();
}

class _RentalBookingPageState extends State<RentalBookingPage> {
  DateTime _startDate = DateTime.now();
  TimeOfDay _startTime = TimeOfDay.now();
  int _durationHours = 1;
  bool _withHelmet = false;
  bool _withInsurance = false;

  static const double _helmetPrice = 50.0;
  static const double _insurancePerHour = 20.0;

  double get _basePrice => widget.vehicle.pricePerHour * _durationHours;
  double get _helmetCost => _withHelmet ? _helmetPrice : 0;
  double get _insuranceCost =>
      _withInsurance ? _insurancePerHour * _durationHours : 0;
  double get _subtotal => _basePrice + _helmetCost + _insuranceCost;
  double get _platformFee => _subtotal * AppConfig.platformCommissionRate;
  double get _totalPrice => _subtotal + _platformFee;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
        title: const Text('Book Vehicle'),
      ),
      body: BlocListener<RentalBloc, RentalState>(
        listener: (context, state) {
          if (state is RentalBookingCreatedState) {
            context.go('/rental/confirmation/${state.rental.id}');
          } else if (state is RentalErrorState) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(state.message)),
            );
          }
        },
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Vehicle Summary Card
              _buildVehicleSummary(),
              const SizedBox(height: 24),

              // Date & Time Selection
              _buildDateTimeSection(),
              const SizedBox(height: 24),

              // Duration Selection
              _buildDurationSection(),
              const SizedBox(height: 24),

              // Add-ons
              _buildAddOnsSection(),
              const SizedBox(height: 24),

              // Price Breakdown
              _buildPriceBreakdown(),
              const SizedBox(height: 32),

              // Terms & Conditions
              _buildTermsSection(),
              const SizedBox(height: 100),
            ],
          ),
        ),
      ),
      bottomNavigationBar: _buildBottomBar(),
    );
  }

  Widget _buildVehicleSummary() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).cardColor,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: Image.network(
              widget.vehicle.images.isNotEmpty
                  ? widget.vehicle.images.first
                  : 'https://via.placeholder.com/100',
              width: 80,
              height: 80,
              fit: BoxFit.cover,
              errorBuilder: (context, error, stackTrace) {
                return Container(
                  width: 80,
                  height: 80,
                  color: Colors.grey[300],
                  child: const Icon(Icons.two_wheeler, size: 40),
                );
              },
            ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  widget.vehicle.model,
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                const SizedBox(height: 4),
                Text(
                  widget.vehicle.type.name.toUpperCase(),
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppColors.rentMode,
                        fontWeight: FontWeight.w600,
                      ),
                ),
                const SizedBox(height: 4),
                Text(
                  '₹${widget.vehicle.pricePerHour.toStringAsFixed(0)}/hour',
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                        color: AppColors.rentMode,
                        fontWeight: FontWeight.bold,
                      ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDateTimeSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Start Date & Time',
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(
              child: _buildSelectionCard(
                icon: Icons.calendar_today,
                label: 'Date',
                value: DateFormat('MMM dd, yyyy').format(_startDate),
                onTap: _selectDate,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: _buildSelectionCard(
                icon: Icons.access_time,
                label: 'Time',
                value: _startTime.format(context),
                onTap: _selectTime,
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildSelectionCard({
    required IconData icon,
    required String label,
    required String value,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          border: Border.all(color: Colors.grey.withOpacity(0.3)),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(icon, size: 18, color: AppColors.rentMode),
                const SizedBox(width: 8),
                Text(
                  label,
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppColors.textSecondaryLight,
                      ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              value,
              style: Theme.of(context).textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDurationSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Duration',
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey.withOpacity(0.3)),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _buildDurationButton(
                icon: Icons.remove,
                onPressed: _durationHours > 1
                    ? () => setState(() => _durationHours--)
                    : null,
              ),
              const SizedBox(width: 32),
              Column(
                children: [
                  Text(
                    _durationHours.toString(),
                    style: Theme.of(context).textTheme.headlineLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: AppColors.rentMode,
                        ),
                  ),
                  Text(
                    _durationHours == 1 ? 'hour' : 'hours',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: AppColors.textSecondaryLight,
                        ),
                  ),
                ],
              ),
              const SizedBox(width: 32),
              _buildDurationButton(
                icon: Icons.add,
                onPressed: _durationHours < 24
                    ? () => setState(() => _durationHours++)
                    : null,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [2, 4, 8, 12, 24].map((hours) {
            final isSelected = _durationHours == hours;
            return ChoiceChip(
              label: Text('${hours}h'),
              selected: isSelected,
              selectedColor: AppColors.rentMode.withOpacity(0.2),
              labelStyle: TextStyle(
                color: isSelected ? AppColors.rentMode : null,
                fontWeight: isSelected ? FontWeight.bold : null,
              ),
              onSelected: (selected) {
                if (selected) {
                  setState(() => _durationHours = hours);
                }
              },
            );
          }).toList(),
        ),
      ],
    );
  }

  Widget _buildDurationButton({
    required IconData icon,
    VoidCallback? onPressed,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: onPressed != null
            ? AppColors.rentMode.withOpacity(0.1)
            : Colors.grey.withOpacity(0.1),
        shape: BoxShape.circle,
      ),
      child: IconButton(
        onPressed: onPressed,
        icon: Icon(
          icon,
          color: onPressed != null ? AppColors.rentMode : Colors.grey,
        ),
      ),
    );
  }

  Widget _buildAddOnsSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Add-ons',
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
        ),
        const SizedBox(height: 16),
        _buildAddOnItem(
          icon: Icons.sports_motorsports,
          title: 'Helmet',
          subtitle: '₹${_helmetPrice.toStringAsFixed(0)}',
          value: _withHelmet,
          onChanged: (value) => setState(() => _withHelmet = value ?? false),
        ),
        const SizedBox(height: 12),
        _buildAddOnItem(
          icon: Icons.shield,
          title: 'Insurance',
          subtitle: '₹${_insurancePerHour.toStringAsFixed(0)}/hour',
          value: _withInsurance,
          onChanged: (value) => setState(() => _withInsurance = value ?? false),
        ),
      ],
    );
  }

  Widget _buildAddOnItem({
    required IconData icon,
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool?> onChanged,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        border: Border.all(
          color: value ? AppColors.rentMode : Colors.grey.withOpacity(0.3),
        ),
        borderRadius: BorderRadius.circular(12),
        color: value ? AppColors.rentMode.withOpacity(0.05) : null,
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: AppColors.rentMode.withOpacity(0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: AppColors.rentMode),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                ),
                Text(
                  subtitle,
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppColors.textSecondaryLight,
                      ),
                ),
              ],
            ),
          ),
          Checkbox(
            value: value,
            onChanged: onChanged,
            activeColor: AppColors.rentMode,
          ),
        ],
      ),
    );
  }

  Widget _buildPriceBreakdown() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.rentMode.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.rentMode.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Price Breakdown',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 16),
          _buildPriceRow(
            'Base Price (₹${widget.vehicle.pricePerHour.toStringAsFixed(0)} × $_durationHours hrs)',
            '₹${_basePrice.toStringAsFixed(0)}',
          ),
          if (_withHelmet) ...[
            const SizedBox(height: 8),
            _buildPriceRow('Helmet', '₹${_helmetCost.toStringAsFixed(0)}'),
          ],
          if (_withInsurance) ...[
            const SizedBox(height: 8),
            _buildPriceRow(
                'Insurance', '₹${_insuranceCost.toStringAsFixed(0)}'),
          ],
          const SizedBox(height: 8),
          _buildPriceRow(
            'Platform Fee (${(AppConfig.platformCommissionRate * 100).toStringAsFixed(0)}%)',
            '₹${_platformFee.toStringAsFixed(0)}',
          ),
          const Divider(height: 24),
          _buildPriceRow(
            'Total',
            '₹${_totalPrice.toStringAsFixed(0)}',
            isTotal: true,
          ),
        ],
      ),
    );
  }

  Widget _buildPriceRow(String label, String value, {bool isTotal = false}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: isTotal
              ? Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.bold,
                  )
              : Theme.of(context).textTheme.bodyMedium,
        ),
        Text(
          value,
          style: isTotal
              ? Theme.of(context).textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.bold,
                    color: AppColors.rentMode,
                  )
              : Theme.of(context).textTheme.bodyMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
        ),
      ],
    );
  }

  Widget _buildTermsSection() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.amber.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.amber.withOpacity(0.3)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.info_outline, color: Colors.amber, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Important Terms',
                  style: Theme.of(context).textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                ),
                const SizedBox(height: 8),
                Text(
                  '• Valid driving license required at pickup\n'
                  '• Fuel charges are not included\n'
                  '• Late return charges: ₹${(widget.vehicle.pricePerHour * 1.5).toStringAsFixed(0)}/hour\n'
                  '• Security deposit will be collected at pickup',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        height: 1.5,
                      ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Theme.of(context).scaffoldBackgroundColor,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: SafeArea(
        child: Row(
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '₹${_totalPrice.toStringAsFixed(0)}',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.bold,
                        color: AppColors.rentMode,
                      ),
                ),
                Text(
                  'Total Amount',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: AppColors.textSecondaryLight,
                      ),
                ),
              ],
            ),
            const SizedBox(width: 24),
            Expanded(
              child: BlocBuilder<RentalBloc, RentalState>(
                builder: (context, state) {
                  final isLoading = state is RentalLoadingState;
                  return ElevatedButton(
                    onPressed: isLoading ? null : _proceedToPayment,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.rentMode,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: isLoading
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation(Colors.white),
                            ),
                          )
                        : const Text(
                            'Proceed to Pay',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _selectDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: _startDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 30)),
    );
    if (date != null) {
      setState(() => _startDate = date);
    }
  }

  Future<void> _selectTime() async {
    final time = await showTimePicker(
      context: context,
      initialTime: _startTime,
    );
    if (time != null) {
      setState(() => _startTime = time);
    }
  }

  void _proceedToPayment() {
    final startDateTime = DateTime(
      _startDate.year,
      _startDate.month,
      _startDate.day,
      _startTime.hour,
      _startTime.minute,
    );

    context.read<RentalBloc>().add(CreateRentalBookingEvent(
          vehicleId: widget.vehicle.id,
          startTime: startDateTime,
          durationHours: _durationHours,
          withHelmet: _withHelmet,
          withInsurance: _withInsurance,
          totalAmount: _totalPrice,
        ));
  }
}
