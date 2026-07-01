import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

class BusinessProvider extends ChangeNotifier {
  List<Map<String, dynamic>> _businesses = [];
  Map<String, dynamic>? _currentBusiness;

  List<Map<String, dynamic>> get businesses => _businesses;
  Map<String, dynamic>? get currentBusiness => _currentBusiness;

  void selectBusiness(Map<String, dynamic> business) {
    _currentBusiness = business;
    notifyListeners();
  }

  Future<void> fetchBusinesses() async {
    // API call here
    notifyListeners();
  }
}
