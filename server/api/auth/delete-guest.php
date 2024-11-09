<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/User.php';
include_once '../../utils/SessionManager.php';

$database = new Database();
$db = $database->getConnection();
$user = new User($db);

if (session_status() === PHP_SESSION_NONE) {
  session_start();
}

$userId = $_SESSION['user_id'] ?? null;
$isGuest = $_SESSION['is_guest'] ?? false;

if (!$userId || !$isGuest) {
  http_response_code(403);
  echo json_encode(array("message" => "Only guest users can be deleted"));
  exit();
}

if ($user->deleteGuestUser($userId)) {
  session_destroy();
  http_response_code(200);
  echo json_encode(array("message" => "Guest user deleted successfully"));
} else {
  http_response_code(503);
  echo json_encode(array("message" => "Failed to delete guest user"));
}
