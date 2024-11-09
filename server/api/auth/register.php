<?php
include_once '../../config/cors.php';
include_once '../../config/Database.php';
include_once '../../models/User.php';

$database = new Database();
$db = $database->getConnection();

$user = new User($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->username) && !empty($data->email) && !empty($data->password)) {
  session_start();
  $isGuest = isset($_SESSION['is_guest']) && $_SESSION['is_guest'];
  $guestId = $_SESSION['user_id'] ?? null;

  if ($isGuest && $guestId) {
    if ($user->convertGuestToRegular($guestId, $data->username, $data->email, $data->password)) {
      $_SESSION['username'] = $data->username;
      $_SESSION['is_guest'] = false;

      http_response_code(200);
      echo json_encode(array(
        "message" => "Guest account converted successfully.",
        "user_id" => $guestId,
        "username" => $data->username
      ));
    } else {
      http_response_code(503);
      echo json_encode(array("message" => "Unable to convert guest account."));
    }
  } else {
    $user->username = $data->username;
    $user->email = $data->email;
    $user->password = $data->password;

    $user_id = $user->create();

    if ($user_id) {
      $_SESSION['user_id'] = $user_id;
      $_SESSION['username'] = $user->username;

      http_response_code(201);
      echo json_encode(array(
        "message" => "User registered successfully.",
        "user_id" => $user_id,
        "username" => $user->username
      ));
    } else {
      http_response_code(503);
      echo json_encode(array("message" => "Unable to register user."));
    }
  }
} else {
  http_response_code(400);
  echo json_encode(array("message" => "Unable to register user. Data is incomplete."));
}
