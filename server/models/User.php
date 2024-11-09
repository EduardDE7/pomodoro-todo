<?php
class User
{
  private $conn;
  private $table = 'users';

  public $id;
  public $username;
  public $email;
  public $password;
  public $is_guest;

  public function __construct($db)
  {
    $this->conn = $db;
  }

  public function create()
  {
    $query = "INSERT INTO " . $this->table . "
                SET
                    username = :username,
                    email = :email,
                    password_hash = :password";

    $stmt = $this->conn->prepare($query);

    $password_hash = password_hash($this->password, PASSWORD_DEFAULT);

    $stmt->bindParam(':username', $this->username);
    $stmt->bindParam(':email', $this->email);
    $stmt->bindParam(':password', $password_hash);

    if ($stmt->execute()) {
      return $this->conn->lastInsertId();
    }
    return false;
  }

  public function login()
  {
    try {
      $query = "SELECT id, username, password_hash, is_guest 
                  FROM " . $this->table . "
                  WHERE email = :email";

      $stmt = $this->conn->prepare($query);
      $stmt->bindParam(':email', $this->email);
      $stmt->execute();

      $row = $stmt->fetch(PDO::FETCH_ASSOC);

      if ($row && password_verify($this->password, $row['password_hash'])) {
        return array(
          'id' => $row['id'],
          'username' => $row['username'],
          'is_guest' => (bool)$row['is_guest']
        );
      }
      return false;
    } catch (PDOException $e) {
      error_log("Login error: " . $e->getMessage());
      return false;
    }
  }

  public function createGuest()
  {
    $query = "INSERT INTO " . $this->table . "
              SET
                  username = :username,
                  email = :email,
                  password_hash = :password,
                  is_guest = true";

    $stmt = $this->conn->prepare($query);

    $tempPassword = bin2hex(random_bytes(6));
    $password_hash = password_hash($tempPassword, PASSWORD_DEFAULT);
    $timestamp = time();
    $username = "guest_" . $timestamp;
    $email = $username . "@guest.local";

    $stmt->bindParam(':username', $username);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':password', $password_hash);

    if ($stmt->execute()) {
      return [
        'id' => $this->conn->lastInsertId(),
        'username' => $username
      ];
    }
    return false;
  }

  public function convertGuestToRegular($guestId, $username, $email, $password)
  {
    $query = "UPDATE " . $this->table . "
              SET
                  username = :username,
                  email = :email,
                  password_hash = :password,
                  is_guest = false
              WHERE id = :id";

    $stmt = $this->conn->prepare($query);

    $password_hash = password_hash($password, PASSWORD_DEFAULT);

    $stmt->bindParam(':username', $username);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':password', $password_hash);
    $stmt->bindParam(':id', $guestId);

    return $stmt->execute();
  }

  public function deleteGuestUser($userId)
  {
    try {
      $this->conn->beginTransaction();

      $taskQuery = "DELETE FROM tasks WHERE user_id = :user_id";
      $taskStmt = $this->conn->prepare($taskQuery);
      $taskStmt->bindParam(':user_id', $userId);
      $taskStmt->execute();

      $userQuery = "DELETE FROM " . $this->table . " 
                     WHERE id = :id AND is_guest = true";
      $userStmt = $this->conn->prepare($userQuery);
      $userStmt->bindParam(':id', $userId);
      $userStmt->execute();

      $this->conn->commit();
      return true;
    } catch (PDOException $e) {
      $this->conn->rollBack();
      return false;
    }
  }
}
