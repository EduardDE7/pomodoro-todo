<?php
include_once '../../config/cors.php';
include_once '../../utils/SessionManager.php';

session_start();

if (isset($_SESSION['user_id']) && isset($_SESSION['username'])) {
  http_response_code(200);
  echo json_encode(array(
    "user_id" => $_SESSION['user_id'],
    "username" => $_SESSION['username'],
    "is_guest" => $_SESSION['is_guest'] ?? false
  ));
} else {
  http_response_code(401);
  echo json_encode(array("message" => "No active session"));
}
