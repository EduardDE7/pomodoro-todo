<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/User.php';

$database = new Database();
$db = $database->getConnection();

$user = new User($db);
$result = $user->createGuest();

if ($result) {
  session_start();
  $_SESSION['user_id'] = $result['id'];
  $_SESSION['username'] = $result['username'];
  $_SESSION['is_guest'] = true;

  http_response_code(201);
  echo json_encode(array(
    "message" => "Guest login successful",
    "user_id" => $result['id'],
    "username" => $result['username'],
    "is_guest" => true
  ));
} else {
  http_response_code(503);
  echo json_encode(array("message" => "Unable to create guest account."));
}
